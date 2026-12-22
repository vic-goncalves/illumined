// Exodus 32. While Moses is long on the mountain the people make Aaron give them gods: he melts their earrings
// into a calf, and they feast and dance to it. On the mountain Moses pleads for them. He comes down with the two
// tables, sees the calf, and breaks the tables beneath the mount; he burns the calf, grinds it to powder, and
// makes them drink it. The sons of Levi come to him at the gate, and three thousand fall. Moses goes back up to
// ask forgiveness: if not, blot me out of thy book.
// Its own: gold against cobalt. A calf as big as a house stands blazing in the middle of the frame, dancers
// going round it in the firelight; then, cut to again and again, a man alone in the blue inside of a cloud. The
// two meet once, on a black slope with the whole gold camp burning below it.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, lerp, bayer } = D;
  const placeOf = (n) => (n <= 6 ? 'calf' : n <= 14 ? 'cloud' : n <= 19 ? 'slope' : n <= 24 ? 'calf' : n <= 30 ? 'gate' : n <= 34 ? 'cloud' : 'gate');
  const SKIES = {
    late: { cols: [0x5c5470, 0x906c74, 0xc88c70, 0xe8ac74, 0xf4c888], amb: [0.98, 0.84, 0.74] },
    fire: { cols: [0x1c1630, 0x342040, 0x5c3048, 0x8c4848, 0xb46848], amb: [0.62, 0.48, 0.52] },
    feast: { cols: [0x9a7c70, 0xc89c78, 0xeabc80, 0xf8d490, 0xfce0a4], amb: [1.08, 0.94, 0.78] },
    cobalt: { cols: [0x14245c, 0x1e3a80, 0x2c54a0, 0x4474b8, 0x6494cc], amb: [0.7, 0.8, 1.06] },
    wrath: { cols: [0x1c1a48, 0x2c2660, 0x4c3470, 0x743c70, 0x9c4c68], amb: [0.76, 0.62, 0.84] },
    mercy: { cols: [0x2c5494, 0x4c7cb4, 0x7ca8cc, 0xacccdc, 0xd4e4e4], amb: [0.9, 0.96, 1.08] },
    dusk: { cols: [0x101430, 0x1c1e44, 0x34305c, 0x5c4468, 0x885c64], amb: [0.5, 0.48, 0.62] },
    ash: { cols: [0x3c3a44, 0x565056, 0x746a68, 0x948478, 0xac9a88], amb: [0.76, 0.72, 0.72] },
    red: { cols: [0x241c30, 0x443040, 0x74443c, 0xa86044, 0xc88050], amb: [0.72, 0.58, 0.56] },
    grey: { cols: [0x747c8c, 0x949aa4, 0xb4b6b4, 0xccc8bc, 0xd8d0c0], amb: [0.86, 0.86, 0.9] },
  };
  const skyOf = (n) => (n <= 2 ? 'late' : n === 3 ? 'late' : n <= 5 ? 'fire' : n === 6 ? 'feast' : n <= 9 ? 'cobalt' : n === 10 ? 'wrath' : n <= 13 ? 'cobalt' : n === 14 ? 'mercy' : n <= 19 ? 'dusk' : n <= 24 ? 'ash' : n <= 29 ? 'red' : n === 30 ? 'grey' : n <= 34 ? (n === 34 ? 'mercy' : 'cobalt') : 'grey');

  const CALF = [
    '.....................h..h..', '.....................hggh..', '....................hgggg..', '...................hggegggg', '.hhhhhhhhhhhhhhh..hhgggggdd', 'hggggggggggggggghhgggggd...',
    'hgggggggggggggggggggggd....', 'dgggggggggggggggggggdd.....', 'd.ggggggggggggggggggd......', 'd.dggggggggggggggggd.......', 'd.ddggdddddddddgggdd.......', '..dggd........ddggd........',
    '...gg..........dg.g........', '...dg..........dg.dg.......', '...dg..........dg.dg.......', '...dg..........dg.dg.......', '..hdd.........hdd.hdd......'];
  const GOLD = { h: 0xfff0a8, g: 0xf0b83c, d: 0xb0742a, e: 0x5a3420 }, CHAR = { h: 0x8a6440, g: 0x4c3a30, d: 0x2a2224, e: 0x1a1418 };

  // ================================================================ the camp round the calf (32:1-6, 20-24)
  const CX = 240, G = 132;
  function paintCamp(k) {
    const L = k.layer(560, 270);
    // the mountain's foot straight behind, dark, its top gone out of the frame into cloud
    D.paintRange(L, { ridge: (x) => -30 + Math.abs(x - 300) * 0.42 + vnoise(x / 15, 0, 3201) * 18, cols: [0xa87868, 0x845c5c, 0x604450, 0x443444], foot: 0xa88070, grain: 30, light: 1, seed: 3202 });
    D.paintLand(L, { top: 0, line: G, seed: 3203, cols: [0xd0a07c, 0xc4906c, 0xb48060, 0xa07054, 0x88604c], marks: [['stone', 3, [0xe0b494, 0x8c6250, 0x5c4440]], ['ripple', 3, [0xdcb08c, 0xa47658, 0x8c6450]]],
      over: (x, wy) => { const d = Math.hypot((x - 280) / 190, (wy - 214) / 46); return d > 0.86 && d < 1.06 && h2(x, wy) > 0.3 ? 0x946850 : null; } }); // the ring their feet have worn
    return L;
  }
  function calfAt(f, s, t, rise, k, dead) {
    const P = f.at(1, { reveal: rise }), B = P.as('altar');
    for (let r = 0; r < 4; r++) for (let c = 0; c < 9; c++) { const x = CX - 72 + c * 16 + (r % 2) * 4, y = 222 - r * 9; B.rect(x, y - 8, 15, 8, [0xb89078, 0x9c7464, 0xc8a084][(r * 5 + c * 3) % 3]); B.rect(x, y - 8, 15, 1, 0xe0bca0); }
    const S = D.scaled(P, CX, 186, 4).as('calf');
    S.sprite(CALF, CX - 13, 170, dead ? CHAR : GOLD);
    if (!dead) { // light running over the metal
      const u = (t * 0.35) % 2; if (u < 1) for (let j = 0; j < 7; j++) { const c = Math.floor(u * 26) - j; if ((CALF[4 + j] || '')[c] === 'g') S.put(CX - 13 + c, 174 + j, 0xfff6c8); }
    }
  }
  function calf(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    f.layer(A.camp, 1, { x: -40 });
    for (const [i, [x, y]] of [[36, 146], [104, 140], [380, 140], [452, 148]].entries()) D.place(f, A.tents[i % 3], x, y);
    const made = s.track('made', n >= 5 || (n === 4 && v > 1.5) ? 1 : 0, 2.5), altar = n >= 4, burnt = n >= 20;
    // the melting fire (32:3-4), then altar fires, then the fire the calf is burned in (32:20)
    const pit = s.track('pit', n === 3 || (n === 4 && v < 3) ? 1 : 0, 1.5), P = f.at(1);
    if (pit > 0.02) { D.fire(P.as('fire'), t, CX, 208, 24, 48 * pit, pit); P.ellipse(CX, 209, 28, 5, 0x3c2a2c); P.ellipse(CX, 196, 15, 9, 0x5a3c34); P.glow(CX, 190, [1, 0.8, 0.3], pit); for (let x = -12; x <= 12; x++) for (let y = 0; y < 3; y++) P.glow(CX + x, 188 + y, [1, 0.82, 0.36], pit); f.light(CX, 184, 170, 1.2 * pit, 1); }
    const gone = s.track('ground', n >= 21 || (n === 20 && v > 3) ? 1 : 0, 2);
    if (altar && made > 0.01 && gone < 0.99) { calfAt(f, s, t, made * (1 - gone), 1, n === 20 && v > 1); if (!burnt) f.light(CX, 150, 190, 0.85 * made, 1); }
    if (n === 20) { D.fire(f.at(1).as('fire'), t, CX, 222, 74, 96 * s.track('burn', v > 3.4 ? 0.25 : 1, 1.5), 1); f.light(CX, 170, 210, 1.2, 1); }
    if (n === 5 || n === 6) for (const x of [CX - 96, CX + 96]) { P.poly([[x - 8, 226], [x + 8, 226], [x + 6, 212], [x - 6, 212]], 0x8a6454); D.fire(P.as('fire'), t + x, x, 212, 6, 22, 1); f.light(x, 200, 90, 0.7, 1); }
    // the bitter gold water (32:20 on): a brook across the front
    const brook = s.track('brook', burnt ? 1 : 0, 1);
    if (brook > 0.01) { const W = f.at(1, { reveal: brook, shadow: false }); for (let y = 236; y < 256; y++) for (let x = 0; x < 480; x++) { const e = Math.sin(x / 34) * 3; if (y < 238 + e || y > 252 + e) continue; const m = (x + Math.floor(y * 2.3) - Math.floor(t * 9)) % 23; W.put(x, y, m === 0 ? 0xffe08c : h2(x - Math.floor(t * 9), y) > 0.96 ? 0xf0b83c : m < 5 ? 0x7a9aa4 : 0x4c6c80); } }
    if (gone > 0.5) { P.ellipse(CX, 216, 44, 9, 0x4a3c3c); P.ellipse(CX - 4, 212, 30, 6, 0x6a5450); for (let i = 0; i < 14; i++) P.put(CX - 30 + (i * 17) % 60, 210 + (i * 5) % 9, 0xd8a43c); D.fire(P.as('fire'), t, CX + 6, 212, 7, 9, 1); f.light(CX, 204, 90, 0.6, 1); }
    const dance = n === 6;
    D.drawCrowd(f, s, A.mem, 'camp', 24, (i) => {
      const a = (i / 24) * Math.PI * 2, side = i % 2 ? 1 : -1;
      if (dance) { const b = a + t * 0.25; const y = 214 + Math.sin(b) * 40; if (Math.sin(b) < 0 && Math.abs(Math.cos(b)) < 0.46) return null; /* behind the calf */ return { x: CX + Math.cos(b) * 178, y, scale: 2, dir: Math.sin(b) > 0 ? -1 : 1, pose: 'walk', hand: Math.floor(t * 2 + i) % 2 ? [6, -20] : [9, -13], smile: true }; }
      if (burnt) return i > 17 ? null : { x: 14 + i * 27 + (i > 8 ? 0 : -4), y: i > 5 && i < 12 ? 262 : 234, scale: 2, dir: side, pose: 'kneel', look: 'down', hold: i % 4 === 0 ? 'jar' : null };
      if (n >= 4 && Math.sin(a) < 0 && Math.abs(Math.cos(a)) < 0.46) return null;
      if (n >= 4) return { x: CX + Math.cos(a) * (170 + (i % 3) * 14), y: 214 + Math.sin(a) * 40, scale: 2, dir: Math.cos(a) > 0 ? -1 : 1, pose: n === 5 ? (i % 3 ? 'kneel' : 'stand') : 'stand', hand: n === 4 && i % 3 === 0 ? [8, -16] : null, look: n === 5 ? 'down' : 'up' };
      const near = n === 3 && i % 4 === 0;
      return { x: Math.round(n === 1 ? 190 + side * (30 + (i >> 1) * 15) : CX + side * ((near ? 44 : 60) + (i >> 1) * 13)), y: 180 + h2(i, 81) * 58, scale: 2, dir: -side, hand: n === 1 && i % 3 === 0 ? [8, -17] : n === 2 && i % 2 ? [3, -17] : near ? [9, -10] : null, hold: near ? true && 'sack' : null };
    }, { dur: dance ? 0.12 : 2.5, fade: dance ? 0.5 : 1.6 });
    const lead = {};
    if (n <= 5) lead.aaron = { x: n === 1 ? 190 : n === 2 ? 240 : n === 5 ? 338 : 300, y: n === 5 ? 248 : 240, scale: 3, dir: n === 1 || n === 5 ? -1 : -1, hand: n === 2 ? [9, -10] : n === 3 ? [9, -9] : n === 4 ? (Math.sin(t * 5) > 0 ? [10, -14] : [9, -12]) : n === 5 ? [6, -21] : null, hold: n === 4 ? 'knife' : null, look: n === 4 ? 'up' : 'ahead' };
    if (burnt) {
      lead.moses = { x: n === 20 ? 330 : 202, y: 234, scale: 3, dir: n === 20 ? -1 : 1, hand: n === 20 ? (v > 3 ? [9, -6] : [9, -14]) : n === 21 ? [9, -13] : null };
      if (n >= 21) lead.aaron = { x: 292, y: 236, scale: 3, dir: -1, look: n === 22 ? 'down' : 'ahead', hand: n === 22 ? [6, -10] : n === 23 ? [-6, -13] : n === 24 ? [-7, -4] : null };
    }
    D.drawCast(f, s, A.mem, lead, { aaron: 190, moses: 330 }, { walk: () => ({ pace: 50, max: 2.5 }) });
  }

  // ================================================================ inside the cloud, on the mountain (32:7-14, 31-34)
  function paintSummit(k) {
    const L = k.layer(520, 270), back = k.layer(620, 270);
    for (let y = 0; y < 270; y++) for (let x = 0; x < 620; x++) {
      const at = (u) => vnoise(u / 90, y / 40, 3210) * 0.6 + vnoise(u / 34, y / 17, 3211) * 0.28 + vnoise(u / 12, y / 8, 3212) * 0.12 - Math.abs(y - 130) / 700;
      const join = clamp((x - 480) / 140, 0, 1), tone = Math.floor((lerp(at(x), at(x - 620), join) - 0.3) * 9 + bayer(x, y) * 1.3 - 0.6); // the two ends meet, so it can drift round
      if (tone < 0) continue;
      back.put(x, y, [0x2c4c90, 0x3c64a8, 0x5480bc, 0x749cd0, 0x9cc0e0][Math.min(tone, 4)]);
    }
    for (let x = 0; x < 520; x++) {
      const e = 206 + ((x - 200) / 200) ** 2 * 22 + (vnoise(x / 13, 0, 3212) - 0.5) * 16 - (x > 330 ? Math.min(110, (x - 330) * 1.5) : 0) + (x > 424 ? (x - 424) * 0.5 : 0);
      for (let y = Math.max(0, Math.round(e)); y < 270; y++) { const d = y - e, c = (x + d * 0.7 + vnoise(x / 30, y / 18, 3213) * 34) % 31; L.put(x, y, d < 2 ? 0x9cb8d8 : mixc(0x50628c, 0x222c50, clamp(d / 70 + c / 80 + (bayer(x, y) - 0.5) * 0.2, 0, 1))); }
    }
    return { L, back };
  }
  // what is spoken of, standing in the cloud: a small gold ring of dancers, the stars promised to Abraham
  function cloud(f, s, A, t, v, n) {
    f.camera(0); D.overcast(f);
    D.drift(f, t, A.top.back, 0.4, 5, {});
    const hot = s.track('hot', n === 10 ? 1 : n === 9 ? 0.4 : 0, 2.5), kind = s.track('kind', n === 14 || n === 34 ? 1 : 0, 3);
    f.light(350, 60, 190, 0.7 + hot * 0.7 + kind * 0.4, 1);
    const sight = s.track('sight', n === 8 ? 1 : 0, 2);
    if (sight > 0.02) { const V = f.at(1, { reveal: sight * 0.9, shadow: false }).as('vision'), S = D.scaled(V, 330, 130, 3); S.sprite(CALF, 317, 114, GOLD); for (let i = 0; i < 8; i++) { const x = 330 + Math.cos(i * 0.8 + t * 0.4) * 66, y = 142 + Math.sin(i * 0.8 + t * 0.4) * 9; V.rect(x - 2, y - 12, 4, 12, 0xffd070); V.rect(x - 1, y - 15, 3, 3, 0xffe8a8); } }
    const sea = s.track('egypt', n === 11 || n === 12 ? 1 : 0, 2);
    if (sea > 0.02) { const V = f.at(1, { reveal: sea * 0.85, shadow: false }).as('vision'); for (const [x, h] of [[290, 60], [390, 60]]) V.poly([[x - 34, 136], [x + 34, 136], [x, 136 - h]], (px) => (px < x ? 0xb4d8f0 : 0x7ca8d4)); for (let i = 0; i < 9; i++) { const x = 262 + i * 18 + (n === 11 ? (t * 6) % 18 : 0); V.rect(x, 140, 4, 11, n === 11 ? 0xf4e4b4 : 0xb8d4ec); V.rect(x, 136, 3, 4, 0xe4f0f8); } }
    const stars = s.track('seed', n === 13 ? 1 : 0, 2);
    if (stars > 0.02) D.drawStars(f, t, A.stars, stars);
    if (stars > 0.02) { const V = f.at(1, { shadow: false }).as('vision'); for (let i = 0; i < 70; i++) { const x = 40 + h2(i, 82) * 400, y = 84 + h2(i, 83) * 90; if (h2(i, 84) < stars) { V.glow(x, y, [1, 0.96, 0.76], 1); if (i % 3 === 0) { V.glow(x + 1, y, [1, 0.96, 0.76], 0.9); V.glow(x, y + 1, [1, 0.96, 0.76], 0.9); V.glow(x + 1, y + 1, [1, 0.96, 0.76], 0.9); } } } }
    f.layer(A.top.L, 1, { x: -20 });
    const tables = n <= 14, P = f.at(1);
    if (tables) { const T = P.as('tables'); for (const x of [96, 118]) { T.rect(x, 180, 18, 28, 0xc8d4e4); T.rect(x + 1, 178, 16, 2, 0xe8f0f8); T.rect(x + 15, 180, 3, 28, 0x8c9cb8); for (let i = 0; i < 6; i++) T.rect(x + 3, 183 + i * 4, 10 - (i % 3) * 2, 1, 0x3c4c70); } f.light(116, 190, 50, 0.5, 1); }
    // the book he would be blotted out of (32:32-33)
    const book = s.track('book', n === 32 || n === 33 ? 1 : 0, 2);
    if (book > 0.02) { const V = f.at(1, { reveal: book, shadow: false }).as('vision'); V.rect(300, 78, 96, 58, 0xfff4d0); V.rect(294, 74, 7, 66, 0xe0b878); V.rect(395, 74, 7, 66, 0xe0b878); for (let i = 0; i < 8; i++) V.rect(308, 84 + i * 6, 34 + (i * 13) % 42, 2, n === 33 && i === 4 ? 0xf0e0b8 : 0x7a5c50); f.light(348, 108, 110, 0.7 * book, 1); }
    const an = s.track('guide', n === 34 ? 1 : 0, 2.5);
    if (an > 0.02) { const x = 396, y = 128, V = D.scaled(f.at(1, { reveal: an, shadow: false }), x, y, 3); D.person(V, x, y, { who: 'angel', figure: 'vision', dir: 1, hand: [9, -14], cloth: [0xffffff, 0xf0f4fc, 0xc4d4ec] }); f.light(x, 90, 100, 0.9 * an, 1); }
    const pose = { 7: 'stand', 8: 'stand', 9: 'stand', 10: 'kneel', 11: 'kneel', 12: 'stand', 13: 'stand', 14: 'kneel', 31: 'kneel', 32: 'kneel', 33: 'stand', 34: 'stand' }[n];
    D.drawCast(f, s, A.mem, { cmoses: { person: 'moses', x: n === 12 || n === 13 ? 214 : n >= 31 ? 190 : 176, y: 216, scale: 4, dir: 1, pose, look: n === 14 || n === 31 || n === 33 ? 'down' : 'up', hand: { 10: [5, -17], 11: [8, -16], 12: [9, -15], 13: [7, -21], 31: [5, -9], 32: [8, -18] }[n] || null } }, { cmoses: 176 }, { wind: 1 });
    f.light(200, 160, 80, 0.55, 1);
    A.wrath = hot; A.mild = kind;
  }

  // ================================================================ the black slope above the camp (32:15-19)
  function paintSlope(k) {
    const far = k.layer(560, 270), near = k.layer(620, 270), lights = [];
    D.paintLand(far, { top: 0, line: 96, seed: 3220, cols: [0x5c4a60, 0x64506a, 0x705a68, 0x7c6460, 0x84685c], marks: [['stone', 3, [0x8c7274, 0x4c4054, 0x342e40]]] });
    D.paintRange(far, { ridge: (x) => 76 + Math.sin(x / 44) * 6 + vnoise(x / 15, 0, 3221) * 12, cols: [0x5c4c68, 0x4a3e5c, 0x3a324e, 0x2c2842], foot: 0x5c4c64, grain: 16, light: 1, seed: 3222 });
    D.paintLand(far, { top: 0, line: 100, seed: 3220, cols: [0x5c4a60, 0x64506a, 0x705a68, 0x7c6460, 0x84685c], marks: [['stone', 3, [0x8c7274, 0x4c4054, 0x342e40]]] });
    for (let i = 0; i < 130; i++) { const p = h2(i, 85), a = i * 2.4, r = 34 + p * 190; const x = 320 + Math.cos(a) * r, y = 152 + Math.sin(a) * r * 0.24; far.poly([[x - 5, y], [x + 5, y], [x, y - 5]], 0x3c2e3c); far.line(x - 5, y, x, y - 5, 0xc87c50); if (i % 5 === 0) lights.push([x - 40 + 8, y]); }
    for (let x = 0; x < 620; x++) { const e = 116 + x * 0.29 + (vnoise(x / 16, 0, 3223) - 0.5) * 22 - Math.max(0, 40 - x) * 1.2; for (let y = Math.max(0, Math.round(e)); y < 270; y++) { const d = y - e, c = (x * 0.8 - d * 0.6 + vnoise(x / 34, y / 22, 3224) * 40 + 200) % 43; near.put(x, y, d < 2 ? 0xc88860 : mixc(0x483c54, 0x1c1a30, clamp(d / 90 + c / 110 + (bayer(x, y) - 0.5) * 0.2, 0, 1))); } }
    return { far, near, lights };
  }
  const slopeY = (x) => 122 + (x + 40) * 0.29;
  function slope(f, s, A, t, v, n) {
    f.camera(s.track('scam', n >= 18 ? 40 : 0, 4)); D.overcast(f); D.drawStars(f, t, A.stars, 0.6);
    f.layer(A.slope.far, 1, { x: -40 });
    const P = f.at(1);
    for (const [i, [x, y]] of A.slope.lights.entries()) { P.glow(x, y - 1, [1, 0.8, 0.35], 1); P.glow(x + 1, y - 1, [1, 0.6, 0.2], 1); if (Math.floor(t * 6 + i) % 2) P.glow(x, y - 2, [1, 0.6, 0.2], 1); }
    f.light(280, 150, 190, 1, 1); f.light(280, 150, 70, 0.9, 1);
    const C = D.scaled(P, 280, 148, 1).as('calf'); C.sprite(CALF, 267, 131, GOLD); P.rect(262, 148, 34, 6, 0xb08870);
    for (let i = 0; i < 34; i++) { const a = i * 0.185 * 1 + t * 0.35, x = 280 + Math.cos(a) * 48, y = 154 + Math.sin(a) * 11, up = Math.floor(t * 3 + i) % 2; if (Math.sin(a) < -0.4 && Math.abs(x - 280) < 20) continue; P.rect(x, y - 5 - up, 2, 5, [0xd87a50, 0xe8b060, 0x8c6a90, 0xc89a78][i % 4]); P.put(x, y - 6 - up, 0x4a2e28); }
    f.layer(A.slope.near, 1, { x: -40 });
    const mx = n === 15 ? 92 : n === 16 ? 104 : n === 17 ? 116 : 144, thrown = s.track('thrown', n === 19 && v > 1.6 ? 1 : 0, 0.8);
    const holding = thrown < 0.05, my = (x) => Math.round(slopeY(x) + 8);
    const at = D.drawCast(f, s, A.mem, {
      smoses: { person: 'moses', x: mx, y: my(mx), scale: 4, dir: 1, look: n === 16 ? 'down' : 'ahead', hand: n === 19 ? (v < 1.6 ? [4, -24] : [9, -8]) : [6, -13] },
      joshua: { person: 'lot', cloth: [0xf0c060, 0xc89040, 0x8a602e], x: mx - 52, y: my(mx - 52) + 14, scale: 4, dir: 1, hand: n === 17 ? [10, -16] : null, hold: 'staff' } }, { smoses: 40, joshua: 24 }, { walk: () => ({ pace: 18, max: 4 }), feet: (x) => my(x) });
    const m = at.smoses || { x: mx }, T = P.as('tables'), gy = my(m.x);
    if (holding) { const up = n === 19 ? s.track('lift', 1, 0.7) : s.track('lift', 0, 0.7), bx = m.x + lerp(14, 6, up), by = gy - lerp(66, 122, up); for (const dx of [0, 15]) { T.rect(bx + dx, by, 13, 22, 0xe0dcd4); T.rect(bx + dx + 1, by - 2, 11, 2, 0xf8f4ec); T.rect(bx + dx + 11, by, 2, 22, 0x9c94a0); for (let i = 0; i < 5; i++) T.rect(bx + dx + 2, by + 3 + i * 4, 8 - (i % 2) * 2, 1, 0x4c4458); } f.light(bx + 14, by + 10, n === 16 ? 80 : 44, n === 16 ? 1 : 0.5, 1); }
    else for (let i = 0; i < 15; i++) { const u = thrown, x = m.x + 30 + (i % 5) * 11 * u + u * 14, floor = my(x) + 4 + (i % 3) * 7; T.poly([[x - 4, lerp(gy - 90, floor, u * u)], [x + 5, lerp(gy - 90, floor, u * u) - 3], [x + 3, lerp(gy - 90, floor, u * u) - 9], [x - 3, lerp(gy - 90, floor, u * u) - 7]], i % 2 ? 0xe0dcd4 : 0xb0a8b0); }
    f.light(m.x + 20, gy - 40, 90, 0.5, 1);
  }

  // ================================================================ the gate of the camp (32:25-30, 35)
  function paintGate(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 44 + Math.abs(x - 90) * 0.18 + vnoise(x / 17, 0, 3230) * 20, cols: [0x9c7068, 0x7c5858, 0x5c4450, 0x443644], foot: 0x9c7868, grain: 24, light: 1, seed: 3231 });
    D.paintLand(L, { top: 0, line: 120, seed: 3232, cols: [0xb48c74, 0xa87e66, 0x9c7058, 0x8c624e, 0x785244], marks: [['stone', 5, [0xc8a088, 0x7c5a4c, 0x503c3c]]], over: (x, wy, p) => D.trail(x, wy, 176, 6, [0xc8a488, 0xb08c74], 3233) || (Math.abs(x - 280) < 14 + p * 70 ? (h2(x, wy) > 0.8 ? 0xa88068 : 0xbc947a) : null) });
    // two rough piles of stone and a thorn hedge between them and the frame's edges
    for (const [a, b] of [[0, 190], [370, 560]]) for (let x = a; x < b; x++) { const inner = a ? x - 370 : 190 - x, pile = inner < 44, top = pile ? 128 - Math.sin((inner / 44) * Math.PI) * 8 : 166 + vnoise(x / 7, 0, 3234) * 14; for (let y = Math.round(top); y < 206; y++) { if (pile) { const r = Math.floor(y / 11), c = Math.floor((x + (r % 2) * 9) / 18), e = y % 11 < 1 || (x + (r % 2) * 9) % 18 < 1; L.put(x, y, e ? 0x4c3a40 : mixc(0xb89080, 0x7c5e5c, h2(r, c) * 0.7 + (y - 120) / 260)); } else if (h2(x, y) < 0.72 - (y < top + 8 ? 0.35 : 0)) L.put(x, y, (x + y * 2) % 7 < 2 ? 0x8c7058 : (x - y) % 5 < 2 ? 0x4c3c38 : 0x342a30); } }
    return L;
  }
  function gate(f, s, A, t, v, n) {
    f.camera(0); D.overcast(f);
    f.layer(A.gate, 1, { x: -40 });
    const P = f.at(1), grim = n === 28 || n === 29;
    for (const [i, [x, y]] of [[176, 142], [240, 138], [304, 144], [206, 158], [276, 160]].entries()) D.place(f, A.tents[i % 3], x, y);
    if (n >= 25 && n <= 29) for (const x of [138, 342]) { P.rect(x - 1, 96, 3, 24, 0x5a4038); D.fire(P.as('fire'), t + x, x, 97, 4, 15, 1); f.light(x, 90, 110, 0.9, 1); }
    // those who fell: still shapes under cloaks among the tents, and mourners (32:28-29, 35)
    if (grim || n === 35 || n === 30) for (let i = 0; i < 9; i++) { const x = 168 + i * 19, y = 170 + (i % 3) * 8, C = f.at(1, { reveal: s.track('fallen', grim || n === 35 ? 1 : 0, 3) }); C.ellipse(x, y, 11, 3, [0x7a6468, 0x64545c, 0x8c7470][i % 3]); C.ellipse(x - 2, y - 1, 8, 1, 0xa89490); }
    D.drawCrowd(f, s, A.mem, 'gate', 22, (i) => {
      const levi = i < 10, c = [0xe4dcc8, 0xb8ac9c, 0x807468];
      if (levi) { if (n === 25) return { x: 180 + i * 14, y: 166 + (i % 3) * 7, scale: 1, cloth: c, dir: 1 }; if (n === 26 || n === 27 || n === 29) return { x: 236 + (i % 5) * 30 + (i > 4 ? 15 : 0) + (n === 26 ? 0 : 0), y: 212 + (i > 4 ? 30 : 0), scale: 2, cloth: c, dir: -1, hold: n === 26 ? null : 'knife', hand: n === 27 ? [5, -14] : null, look: n === 29 ? 'down' : 'ahead' }; if (n === 28) return { x: 160 + i * 18, y: 152 + (i % 3) * 7, scale: 1, cloth: c, dir: i % 2 ? 1 : -1, pose: 'walk', hold: 'knife' }; return null; }
      const j = i - 10;
      if (n === 25) return { x: 170 + j * 13 + Math.sin(t * 2 + j) * 4, y: 176 + h2(j, 86) * 34, scale: j % 3 ? 1 : 2, pose: 'walk', dir: j % 2 ? 1 : -1, hand: j % 2 ? [4, -20] : null, smile: j % 3 === 0 };
      if (n === 26 || n === 27) return { x: 170 + j * 13, y: 162 + (j % 3) * 5, scale: 1, dir: -1 };
      if (n === 30) return { x: 206 + (j % 6) * 36 + (j > 5 ? 16 : 0), y: 212 + (j > 5 ? 32 : 0), scale: 2, dir: -1, pose: j % 3 ? 'kneel' : 'stand', look: 'down' };
      if (n === 35) return { x: 176 + (j % 6) * 28, y: 182 + (j > 5 ? 42 : 0), scale: 2, dir: j % 2 ? 1 : -1, pose: j % 4 === 0 ? 'lie' : j % 2 ? 'sit' : 'kneel', look: 'down' };
      return null;
    });
    if (n !== 35) D.drawCast(f, s, A.mem, { gmoses: { person: 'moses', x: n === 28 ? 80 : n === 30 && v > 3.5 ? 104 : 160, y: 246, scale: 4, dir: n === 28 ? 1 : 1, look: n === 28 ? 'down' : 'ahead', hand: { 25: null, 26: [9, -18], 27: [9, -12], 29: [6, -20], 30: v < 3.5 ? [9, -13] : null }[n] || null, hold: n === 30 ? 'staff' : null } }, { gmoses: 100 });
    A.smoke = n >= 25 && n <= 29 ? 1 : 0;
  }

  D.scene({
    id: 'calf',
    textArea: 'top',
    verses: {
      '32:1': 'Under the empty mountain the people crowd round Aaron: make us gods, for we do not know what has become of Moses.',
      '32:2': 'Aaron holds out his hand: break off your golden earrings and bring them to me.',
      '32:3': 'They bring their gold to him, and it goes into the fire.',
      '32:4': 'He shapes it with a graving tool, and a golden calf stands over them: these are your gods, O Israel.',
      '32:5': 'Aaron builds an altar before it and proclaims a feast for tomorrow.',
      '32:6': 'Early in the morning they burn their offerings, eat and drink, and dance in a ring round the calf.',
      '32:7': 'On the mountain, inside the blue cloud, the LORD speaks to Moses: go down, for your people have corrupted themselves.',
      '32:8': 'The calf and its dancers show gold in the cloud: they have turned aside quickly.',
      '32:9': 'I have seen this people, and it is a stiff-necked people. The cloud begins to darken.',
      '32:10': 'The cloud burns red: let me alone, that I may consume them. Moses falls to his knees.',
      '32:11': 'Moses pleads: why, LORD, against your own people, whom you brought out of Egypt?',
      '32:12': 'He stands: why should the Egyptians say, he brought them out to slay them? Turn from your fierce wrath.',
      '32:13': 'Stars fill the cloud: remember Abraham, Isaac and Israel, and what you swore to them.',
      '32:14': 'The LORD relents, and the cloud grows light.',
      '32:15': 'Moses comes down the black slope at nightfall, the two tables in his hands.',
      '32:16': 'The tables are the work of God, and the writing is God’s writing, cut into the stone.',
      '32:17': 'Joshua points at the glowing camp: there is a noise of war.',
      '32:18': 'Moses listens. It is neither victory nor defeat; it is singing that I hear.',
      '32:19': 'He sees the calf and the dancing, lifts the tables, and breaks them on the rocks beneath the mount.',
      '32:20': 'The calf burns black and is ground to powder, and the people drink it in the water of the brook.',
      '32:21': 'Moses turns to Aaron: what did this people do to you?',
      '32:22': 'Aaron looks at the ground: do not be angry, my lord; you know the people.',
      '32:23': 'He points back at them: they said to me, make us gods.',
      '32:24': 'He waves at the ashes: I cast it into the fire, and there came out this calf.',
      '32:25': 'Torchlight at the gate of the camp, and beyond it the people still running wild.',
      '32:26': 'Moses stands in the gate: who is on the LORD’s side? All the sons of Levi come out to him.',
      '32:27': 'He tells them, every man his sword by his side: go through the camp from gate to gate.',
      '32:28': 'They go in among the tents. Moses bows his head; about three thousand fall that day.',
      '32:29': 'The Levites stand before him again, heads down: consecrate yourselves today to the LORD.',
      '32:30': 'A grey morning: you have sinned a great sin; now I will go up, and perhaps make atonement.',
      '32:31': 'On his knees in the blue cloud: oh, this people have made themselves gods of gold.',
      '32:32': 'Yet now, if you will, forgive their sin; and if not, blot me out of your book.',
      '32:33': 'A line fades from the book: whoever has sinned against me, him will I blot out.',
      '32:34': 'An angel stands ahead in the light, showing the way: go now, lead the people.',
      '32:35': 'The LORD plagues the people for the calf, and they lie and sit among the silent tents.',
    },
    setup(k) {
      const tents = [[0x9a7058, 0x744f44, 0x4e383a], [0x84604e, 0x62463e, 0x423034], [0xb08c68, 0x88664e, 0x5e4438]].map((cols, i) => D.paintTent(k, { w: 56 + i * 8, h: 27 + i * 2, poles: 3, cols }));
      return { mem: {}, tents, camp: paintCamp(k), top: paintSummit(k), slope: paintSlope(k), gate: paintGate(k), stars: D.makeStars(130, 520, 100) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { calf: G, cloud: 220, slope: 100, gate: 120 }[where], 2.5);
      f.haze = 0.09; f.wash = where === 'cloud' ? 0.35 : 0.6; A.smoke = 0;
      ({ calf, cloud, slope, gate })[where](f, s, A, t, v, n);
      A.where = where; A.n = n;
    },
    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'cloud') { D.haze(f, t, 176, 262, A.wrath > 0.5 ? 0xc06078 : 0xa4c4e4, 0.45, 1); if (A.wrath > 0.02) D.particles(t, 0.05, 2.5, (i, age, u) => f.add(h2(i, 87) * 480, 170 - age * 40, 0.8 * A.wrath * (1 - u), 0.25 * A.wrath * (1 - u), 0.12)); if (A.mild > 0.02) D.shaft(f, t, 200, 220, 0.5 * A.mild, { spread: 50, lean: 30 }); }
      if (A.where === 'calf' && n >= 3 && n <= 6) D.particles(t, 0.07, 3, (i, age, u) => f.add(CX + (h2(i, 88) - 0.5) * 220 + Math.sin(age * 2 + i) * 6, 200 - age * 34, 0.7 * (1 - u), 0.4 * (1 - u), 0.1));
      if (n === 20) D.particles(t, 0.15, 4, (i, age, u) => f.puff(CX + (h2(i, 89) - 0.5) * 70 + age * 5, 140 - age * 26, 6 + age * 4, 0.4 * (1 - u), 0x3a3238));
      if (A.smoke) D.haze(f, t, 126, 180, 0x5a4048, 0.4, 0.8);
      if (n === 35) D.haze(f, t, 120, 200, 0xb8b4ac, 0.4, 0.4);
    },
  });
})(globalThis.Diorama);
