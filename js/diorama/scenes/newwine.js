// Luke 5:27-6:16. A toll booth in the middle of one great bridge. Levi's feast under a mulberry tree hung with lamps. A cellar of jars as
// tall as men, where old skins burst and new ones hold. A cornfield from a mouse's height, the ears as big as people. A hall with a wall
// of lattice, where a hand opens in the patterned light. A mountain with the stars wheeling round it all night, and twelve men by day.
// Its own: things hung, poured and turning; light that comes through something.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const { pick, fill, stone, shade } = D.luke;
  const abs = (ref) => { const [c, v] = ref.split(':').map(Number); return c * 100 + v; };
  const placeOf = (n) => (n <= 528 ? 'bridge' : n <= 535 ? 'feast' : n <= 539 ? 'cellar' : n === 603 || n === 604 ? 'shewbread' : n <= 605 ? 'corn' : n <= 611 ? 'lattice' : 'mount');
  const own = (key, from, cloth) => { D.PEOPLE[key] = { ...D.PEOPLE[from], cloth }; };
  own('newwinePhariseeA', 'eli', [0x7078b8, 0x4c5090, 0x343864]); own('newwinePhariseeB', 'haran', [0x9c6c9c, 0x6c4874, 0x483450]); own('newwineWithered', 'gideon', [0xe0b488, 0xac8060, 0x745448]);
  own('newwineGroom', 'boaz', [0xfff4d8, 0xf0cc8c, 0xb48c5c]); own('newwineBride', 'rebekah', [0xffffff, 0xf4dcdc, 0xc8a4b0]); own('newwineTailor', 'hannah', [0x94b0a0, 0x64887c, 0x44605c]); own('newwineVintner', 'noah', [0xc87860, 0x944c48, 0x643438]);
  const WHITE = [0xffffff, 0xd8d0c4], TWELVE = ['peter', 'andrew', 'james', 'john', 'philip', 'bartholomew', 'matthew', 'thomas', 'jamesless', 'zealot', 'thaddaeus', 'judas'];

  const SKIES = {
    gorge: { cols: [0x5c9cc4, 0x94c0d0, 0xc4dcd4, 0xf0ecd0, 0xfff4d4], amb: [1.02, 0.98, 0.9] },
    lamps: { cols: [0x0c1030, 0x141c48, 0x202c5c, 0x344470, 0x54607c], amb: [0.44, 0.42, 0.62] },
    out: { cols: [0x080a20, 0x0c1434, 0x142048, 0x203058, 0x344868], amb: [0.32, 0.34, 0.58] },
    cellar: { cols: [0x201828, 0x241c2c, 0x282030, 0x2c2434, 0x302838], amb: [0.54, 0.44, 0.52] },
    ripe: { cols: [0x6ca0c0, 0xa8c4c4, 0xe4dcb4, 0xfce8a4, 0xfff4b8], amb: [1.04, 0.94, 0.74] },
    room: { cols: [0xc8ece4, 0xd8f4e8, 0xe8fcec, 0xf8fff0, 0xffffff], amb: [0.56, 0.62, 0.68] },
    healed: { cols: [0xf4ecc0, 0xfcf4cc, 0xfff8d8, 0xfffce8, 0xffffff], amb: [0.78, 0.74, 0.66] },
    plot: { cols: [0x98b0b4, 0xa4bcbc, 0xb0c4c0, 0xbcccc4, 0xc8d4c8], amb: [0.4, 0.42, 0.52] },
    stars: { cols: [0x040820, 0x081438, 0x102454, 0x1c3c6c, 0x346080], amb: [0.32, 0.4, 0.7] },
    morning: { cols: [0x4c80bc, 0x84acd0, 0xc4ccd0, 0xf8dcb4, 0xfff0c0], amb: [1.02, 0.94, 0.86] },
  };
  const skyOf = (n) => (n <= 528 ? 'gorge' : n <= 534 ? 'lamps' : n === 535 ? 'out' : n <= 539 ? 'cellar' : n <= 605 ? (n === 603 || n === 604 ? 'cellar' : 'ripe') : n <= 609 ? 'room' : n === 610 ? 'healed' : n === 611 ? 'plot' : n === 612 ? 'stars' : 'morning');

  // ---------------------------------------------------------------- the bridge
  const ROADY = 160, SPAN = [252, 296, 128];                       // the arch: centre, springing row, half width
  function paintBridge(k) {
    const far = k.layer(560, 130), walls = k.layer(480, 270), L = k.layer(480, 270), booth = k.layer(76, 78), C = [0xfff0cc, 0xf0d0a4, 0xd0a884, 0xa88070, 0x7c5c60, 0x584450];
    D.paintRange(far, { ridge: (x) => D.ridge(6001, 58, 26, 80, 0.5)(x) + 30 * Math.exp(-(((x - 290) / 70) ** 2)), cols: [0xd4e0dc, 0xa8c0c8, 0x84a4b8, 0x6888a4], foot: 0xf0ecd4, grain: 22, seed: 6001 });
    const G = [0xe4e89c, 0xa8c068, 0x749450, 0x4c7044, 0x34543c], R = [0xf0dcb8, 0xc8a890, 0x9c807c, 0x70606c, 0x4c4458];
    fill(walls, 0, 96, 480, 270, (x, y) => { // the ravine: two rock walls going down to a green river
      const w = 60 + (270 - y) * 0.52 + (vnoise(y / 9, x < 250 ? 1 : 2, 6002) - 0.5) * 26, d = Math.abs(x - 250) - w; if (d < 0) return y > 244 ? pick([0xf0fcec, 0x8cccb8, 0x4c9c98, 0x34747c], 1 + (vnoise(x / 13, y / 1.6, 6003) - 0.5) * 2.4, x, y) : y > 166 ? pick([0xc4d8c0, 0x9cc0a8, 0x74a090, 0x58847c, 0x44686c], (y - 166) / 20 + (vnoise(x / 15, y / 6, 6004) - 0.5) * 1.6, x, y) : null;
      const top = 120 + 10 * Math.sin(x / 38); if (y < top) return null;
      return y < top + 9 || vnoise(x / 12, y / 8, 6005) > 0.66 ? pick(G, 0.6 + (y - top) / 40 + (h2(x, y) > 0.8 ? 1 : 0), x, y) : pick(R, 1.2 + (x > 250 ? 0 : 1) + (vnoise(x / 6, y / 26, 6006) - 0.5) * 2.2 + (D.mod(y + x * 0.1, 22) < 2 ? 0.8 : 0), x, y);
    });
    fill(L, 0, ROADY - 16, 480, 270, (x, y) => {
      const [cx, cy, r] = SPAN, d = Math.hypot(x - cx, (y - cy) * 1.06), hump = 10 * ((x - cx) / 240) ** 2, top = ROADY - 12 + hump; if (y < top) return null;
      if (y < top + 12) return pick(C, (y < top + 2 ? 0 : 1) + stone(x, y - hump, 12, 22, 6007) * 0.7, x, y);                 // the far parapet
      if (d < r) return null; if (Math.abs(x - cx) > 226 && y > 215 + (vnoise(x / 6, 2, 6008) - 0.5) * 20) return null;
      const ring = d - r; if (ring < 17) { const a = Math.atan2(y - cy, x - cx) * 13; return pick(C, 1 + (h2(Math.floor(a), 7) - 0.5) + (D.mod(a, 1) < 0.1 ? 1.2 : 0) + (ring < 2 ? 1.8 : ring > 15 ? 1.4 : 0), x, y); }
      return pick(C, 1.7 + stone(x, y - hump, 11, 24, 6009) + (y > 215 ? (y - 215) / 60 : 0) + (vnoise(x / 20, y / 30, 6010) > 0.72 ? 0.8 : 0), x, y);
    });
    fill(booth, 0, 0, 76, 78, (x, y) => { if (y < 14) return y > 3 + Math.abs(x - 38) * 0.12 ? pick([0xf0a070, 0xc86850, 0x903f44, 0x642c38], 0.6 + (Math.floor((x - 38) / 9) % 2 ? 1.2 : 0) + y / 14, x, y) : null; for (const cx of [6, 69]) if (Math.abs(x - cx) < 3) return pick([0xd0a070, 0x946850, 0x644440], (x - cx + 3) / 2.4, x, y); if (y > 56 && x > 8 && x < 68) return pick([0xe8b880, 0xb07c58, 0x7c5448, 0x54383c], (y < 59 ? 0 : 1.2) + (vnoise(x / 9, y / 2, 6011) - 0.5) * 1.4, x, y); return null; });
    return { far, walls, L, booth, pine: D.paintPlant(k, 'cypress', 6012, 1), fig: D.paintPlant(k, 'oak', 6013, 0.9, [0xd8e08c, 0xa0b860, 0x6c904c, 0x48703f, 0x305438]) };
  }
  function bridge(f, s, A, t, v, n) {
    const B = A.bridge, P = f.at(1), two = { scale: 2 }, cast = {}, up = n === 528, row = (x) => Math.round(ROADY + 14 + 10 * ((x - 252) / 240) ** 2);
    f.camera(0); D.shine(f, 96, 56, { r: 11, halo: 150 }); D.drift(f, t, A.cloud, 0.06, 1.5, { x: -60, y: 34 });
    f.layer(B.far, 0.05, { x: -40, y: 60 }); f.layer(B.walls, 1); f.water(150, 244, 350, 270, 243, 1); D.flock(f.at(0.5), t, 5, 214, 0xf4f4e8);
    D.place(f, B.pine, 446, 158); D.place(f, B.fig, 40, 160); f.layer(B.L, 1);
    D.place(f, B.booth, 300, row(300));
    for (let i = 0; i < 14; i++) P.ellipse(282 + (i * 3) % 40, row(300) - 23 - Math.floor(i / 7) * 2, 2, 1, i % 3 ? 0xf4c850 : 0xd0d4dc);
    const lx = up ? (v < 1.4 ? 326 : v < 2.6 ? 340 : 216) : 326;
    cast.matthew = { ...two, x: lx, dir: -1, pose: !up || v < 1.4 ? 'sit' : 'stand', look: n === 527 && v < 2.4 ? 'down' : 'ahead', hand: n === 527 && v < 2.4 ? [7, -12] : null, z: 1 };
    cast.bjesus = { ...two, person: 'jesus', x: n === 527 ? (v < 0.3 ? 120 : 240) : v > 2.6 ? 150 : 240, dir: up && v > 2.6 ? -1 : 1, hand: n === 527 && v > 3 ? [9, -16] : up && v < 1.4 ? [8, -14] : null };
    for (const [key, x, who] of [['ba', 200, 'peter'], ['bb', 172, 'john']]) cast[key] = { ...two, person: who, x: n === 527 ? (v < 0.3 ? x - 120 : x) : v > 2.6 ? x - 80 : x, dir: up && v > 2.6 ? -1 : 1 };
    f.light(270, 152, 80, 0.4, 1);
    D.drawCast(f, s, A.mem, cast, { matthew: 326, bjesus: 120, ba: 80, bb: 52 }, { feet: row, fade: 0.6, walk: () => ({ pace: 36, max: 4 }) });
    if (up && v > 1.4) for (let i = 0; i < 5; i++) { const u = clamp((v - 1.4 - i * 0.1) * 1.4, 0, 1); if (u < 1) P.glow(296 - i * 5 - u * 8, row(300) - 24 + u * u * 24, [1, 0.8, 0.34], 1.2); }
    for (let x = 0; x < 480; x += 1) { const y = row(x) + 6; P.put(x, y, 0xfff0cc); }
  }

  // ---------------------------------------------------------------- the feast under the lamps
  const LAMPS = [[104, 100, 0], [128, 84, 1], [150, 122, 2], [184, 104, 0], [208, 134, 1], [226, 98, 2], [276, 126, 0], [292, 100, 1], [322, 130, 2], [346, 104, 0], [374, 118, 1], [390, 90, 2], [166, 78, 2], [312, 82, 0]];
  function paintFeast(k) {
    const wall = k.layer(560, 100), land = k.layer(560, 100), tree = D.paintPlant(k, 'oak', 6101, 2.9, [0xb0c080, 0x788c5c, 0x4c6448, 0x304838, 0x1c2c2c]);
    fill(wall, 0, 0, 560, 100, (x, y) => { const top = 34 + Math.sin(x / 40) * 1.4; if (y < top) return null; const gate = Math.abs(x - 500) < 20 && y > 50; if (gate) return null; return pick([0xe8d4c8, 0xb8a4ac, 0x847890, 0x5c5474, 0x403c58], 1.8 + stone(x, y, 9, 22, 6102) + (y < top + 3 ? -1.4 : 0) + Math.abs(x - 280) / 280, x, y); });
    D.paintLand(land, { top: 180, line: 196, bottom: 280, seed: 6103, cols: [0xb8a890, 0x8c7c78, 0x645c68, 0x484458, 0x343248], marks: [['stone', 3, [0xdcccc0, 0x8c8088, 0x4c465c]], ['grass', 3, [0x9cac84, 0x5c7060, 0x34443f]]] });
    return { wall, land, tree };
  }
  function feast(f, s, A, t, v, n) {
    const E = A.feast, P = f.at(1), two = { scale: 2 }, cast = {}, dark = n === 535;
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 0.7);
    f.layer(A.bridge.far, 0.05, { x: -40, y: 90, tint: [0.7, 0.7, 0.9] }); f.layer(E.wall, 1, { x: -40, y: 104 }); f.layer(E.land, 1, { x: -40, y: 180 });
    D.place(f, E.tree, 244 + Math.round(Math.sin(t * 0.4)), 214);
    // the lamps: lit all through the feast; in 5:35 they go out one after another
    const TINT = [[1, 0.78, 0.38], [1, 0.6, 0.4], [1, 0.88, 0.56]];
    LAMPS.forEach(([x, y, c], i) => { const on = s.track(`lamp${i}`, dark && v > 1 + i * 0.22 ? 0 : 1, 0.5), sw = Math.round(Math.sin(t * 0.9 + i) * 1.4), [r, g, b] = TINT[c]; P.line(x, y - 34, x + sw, y - 6, 0x54484c, 1); P.rect(x + sw - 3, y - 7, 7, 2, 0x8c6050); for (let j = 0; j < 9; j++) { const w = 3.4 * Math.sin(((j + 2) / 12) * Math.PI); for (let a = -w; a <= w; a++) { if (on > 0.1) P.glow(x + sw + a, y - 5 + j, [r, g * (1 - Math.abs(a) * 0.05), b], 0.5 + on * 0.75); else P.put(x + sw + a, y - 5 + j, 0x6c5854); } } P.rect(x + sw - 2, y + 4, 5, 1, 0x8c6050); f.light(x, y - 12, 84, on * 0.7, 1); });
    f.light(242, 200, 54, dark ? 0 : 0.7, 1);
    f.light(240, 214, 150, dark ? 0.12 : 0.5, 1);
    // a long low table: guests behind it and at the ends
    const TX = [104, 384], TY = 222, G = ['laban', 'lot', 'joanna', 'nahor', 'jesus', 'matthew', 'shem', 'magdalene', 'haran'];
    G.forEach((who, i) => { const x = 122 + i * 30, J = who === 'jesus'; if (J && dark && v > 3) return; const show = J && dark ? 1 - clamp((v - 2) / 1, 0, 1) : 1; if (show <= 0) return; const Q = f.at(1, { reveal: show }); D.person(D.scaled(Q, x, TY + 2, 2), x, TY + 2, { who, figure: J || who === 'matthew' ? undefined : 'crowd', pose: 'sit', dir: J ? (n === 531 || n === 532 ? 1 : -1) : i < 4 ? 1 : -1, smile: !dark, look: dark ? 'down' : 'ahead', hand: J ? (n >= 531 && n <= 534 ? [8, -15 - (Math.sin(v * 1.5) > 0 ? 1 : 0)] : [6, -10]) : who === 'matthew' ? [8, -15] : !dark && Math.sin(t * 1.1 + i * 2) > 0.2 ? [5, -16] : [6, -9], blink: (t + i) % 4 < 0.1 }); });
    fill({ put: (x, y, c) => P.put(x, y, c) }, TX[0], TY - 16, TX[1], TY + 2, (x, y) => { const d = y - TY + 16; if (d < 6) return pick([0xf4e8dc, 0xdcc8c0, 0xb8a0a8], d / 4 + (h2(x, y) > 0.9 ? 1 : 0), x, y); return pick([0xd86858, 0xa84450, 0x743044], 0.6 + Math.sin(x / 5) * 0.6 + (d > 15 ? -0.8 : 0), x, y); });
    for (let i = 0; i < 9; i++) { const x = 122 + i * 30; P.ellipse(x, TY - 14, 7, 2, 0xb87c50); P.ellipse(x, TY - 16, 5, 2, i % 2 ? 0xf0b868 : 0xc85870); if (i % 3 === 1) { P.rect(x + 12, TY - 22, 5, 8, 0xc88058); P.rect(x + 13, TY - 24, 3, 2, 0xe8a878); } }
    if (n >= 530) for (const [key, x, turn] of [['newwinePhariseeA', 432, 0], ['newwinePhariseeB', 456, 1]]) cast[key] = { ...two, turban: WHITE, x: n === 530 && v < 0.3 ? 478 : x, y: 242 + turn * 6, dir: -1, hand: n === 530 ? (turn ? [6, -14] : [8, -17]) : n === 533 ? [8, -15] : null };
    if (n === 530 || n === 533) f.light(440, 216, 60, 0.7, 1);
    if (n === 530) cast.fpeter = { ...two, person: 'peter', x: 402, y: 246, dir: 1 };
    if (n === 531) { cast.fsick = { ...two, person: 'laban', x: 74, y: 246, dir: 1, pose: 'sit', look: 'down' }; cast.fcare = { ...two, person: 'joanna', x: 100, y: 250, dir: -1, hand: [8, -11] }; f.light(86, 222, 60, 0.6, 1); }
    if (n === 532) { cast.fsinner = { ...two, person: 'voicePublican', x: v < 0.3 ? 8 : 78, y: 246, dir: 1, hand: v > 3 ? [4, -14] : null, look: v > 3 ? 'up' : 'down' }; f.light(80, 222, 60, 0.6, 1); }
    if (n === 534) { const a = v * 0.9; cast.newwineGroom = { ...two, x: 214 + Math.round(Math.sin(a) * 18), y: 256, dir: 1, hand: [8, -17], smile: true }; cast.newwineBride = { ...two, x: 254 + Math.round(Math.sin(a) * 18), y: 256, dir: -1, hand: [8, -17], smile: true }; f.light(234, 232, 80, 0.7, 1); }
    D.drawCast(f, s, A.mem, cast, { newwinePhariseeA: 478, newwinePhariseeB: 478, fpeter: 402, fsick: 74, fcare: 100, fsinner: 8, newwineGroom: 214, newwineBride: 254 }, { fade: 0.8, walk: () => ({ pace: 30, max: 3 }) });
  }

  // ---------------------------------------------------------------- the cellar
  function paintCellar(k) {
    const L = k.layer(480, 270), jars = k.layer(480, 270), C = [0xe8c8b8, 0xb8908c, 0x886470, 0x60465c, 0x44324a, 0x2e2238, 0x1e182a];
    fill(L, 0, 0, 480, 270, (x, y) => {
      if (y > 212) return pick(C, 3 + Math.abs(x - 320) / 170 + (vnoise(x / 20, y / 4, 6201) - 0.5) * 1.5, x, y);
      for (const cx of [92, 240, 388]) { const dx = (x - cx) / 66, d = y < 96 ? Math.hypot(dx, (y - 96) / 62) : Math.abs(dx); if (d < 1) return pick(C, 3.6 + Math.abs(x - 330) / 240 + stone(x, y, 10, 22, 6202) * 0.9 + (d > 0.9 ? 1.2 : 0), x, y); if (d < 1.12) return pick(C, 2.4 + h2(Math.floor(y / 9), cx) * 0.9 + (D.mod(y, 9) < 1 ? 0.8 : 0), x, y); }
      return pick(C, 4 + stone(x, y, 13, 28, 6203) + (y < 50 ? 0.8 : 0), x, y);
    });
    // steps coming down out of the day at the right
    fill(L, 356, 0, 480, 214, (x, y) => { const st = Math.floor((x - 356) / 12), top = 212 - st * 17; if (y >= top) return pick(C, (y - top < 2 ? 0 : 1.6 + (y - top) / 60) + (vnoise(x / 6, y / 6, 6204) - 0.5), x, y); return y < top - 66 && x > 372 ? pick(C, 3.4 + stone(x, y, 13, 28, 6205), x, y) : y < top - 58 ? 0x5c4454 : null; });
    // jars as tall as a man, sunk a little in the floor
    const jar = (cx, foot, w, h, seed) => fill(jars, cx - w - 3, foot - h, cx + w + 3, foot, (x, y) => { const u = (y - foot + h) / h, r = u < 0.05 ? w * 0.62 : u < 0.13 ? w * 0.48 : w * (0.48 + 0.52 * Math.sin(Math.min(1, (u - 0.13) / 0.5) * 1.57)) * (u > 0.63 ? 1 - ((u - 0.63) / 0.37) ** 2 * 0.42 : 1), d = (x - cx) / r; if (Math.abs(d) > 1) return null; const band = Math.abs(u - 0.32) < 0.012 || Math.abs(u - 0.36) < 0.008; return pick([0xffd8a4, 0xf0a878, 0xc87858, 0x98544c, 0x6c3c44, 0x482a38], 1.7 - d * 1.9 + (band ? 1.1 : 0) + (vnoise(x / 5, y / 8, seed) - 0.5) * 0.9 + (u > 0.94 ? 1 : 0) + (u < 0.05 ? -0.7 : 0), x, y); });
    jar(30, 222, 30, 112, 6211); jar(92, 214, 26, 96, 6212); jar(148, 220, 28, 106, 6213); jar(206, 214, 24, 90, 6214);
    return { L, jars };
  }
  const skin = (Q, x, y, full, c, split) => { const w = 13 + full * 9, h = 20 + full * 6; for (let j = -h; j <= 0; j++) { const u = -j / h, r = w * Math.sin(Math.min(1, (1 - u) * 1.25 + 0.16) * 1.9) * (u > 0.82 ? 0.45 : 1); for (let i = -r; i <= r; i++) { if (split && Math.abs(i - 2 - Math.sin(j) * 2) < split * 3 && u < 0.7) continue; Q.put(x + i, y + j, pick(c, 1 - i / r * 1.1 + (1 - u) * 0.8 + (h2(Math.round(x + i), Math.round(y + j)) > 0.92 ? 0.8 : 0), Math.round(x + i), Math.round(y + j))); } } Q.rect(x - 2, y - h - 4, 4, 4, c[2]); Q.rect(x - 3, y - h - 1, 6, 1, c[3]); };
  function cellar(f, s, A, t, v, n) {
    const E = A.cellar, P = f.at(1), two = { scale: 2 }, cast = {}, WINE = [0xf0849c, 0xc03c5c, 0x842444];
    f.camera(0); D.overcast(f); f.layer(E.L, 1); f.layer(E.jars, 1);
    for (let y = 0; y < 212; y++) for (let x = 372; x < 480; x++) { const st = Math.floor((x - 356) / 12), top = 212 - st * 17; if (y < top && y > top - 58) P.glow(x, y, [1, 0.92, 0.7], 0.9); }
    f.warmColor = [1, 0.88, 0.64]; f.light(420, 130, 230, 0.8, 1); f.light(300, 220, 130, 0.65, 1);
    if (n === 536) {
      // the coat on a line, with a bright new patch that pulls away
      const rip = clamp((v - 2.8) / 2.4, 0, 1), X = 292; P.line(232, 126, 352, 122, 0xd8b488, 1);
      fill({ put: (x, y, c) => P.put(x, y, c) }, X - 40, 124, X + 41, 206, (x, y) => { const dx = Math.abs(x - X), sleeve = y < 146, wide = sleeve ? 40 : 21 + (y - 146) * 0.12; if (dx > wide || (y < 130 && dx < 6)) return null; const px = x - X + 2, py = y - 172, patch = Math.abs(px) < 11 && Math.abs(py) < 11, gap = 11 + rip * (3 + 3 * Math.sin(py * 2.1)); if (!patch && Math.abs(px) < gap && Math.abs(py) < gap && rip > 0) return null; if (patch) return pick([0xff9880, 0xe05048, 0xac343f], 0.6 + px / 14 + (Math.abs(px) > 9 || Math.abs(py) > 9 ? 0.9 : 0), x, y); return pick([0xc4b4a0, 0x988880, 0x746468, 0x544c58], 1 + Math.sin(x / 4 + y / 30) * 0.7 + (x - X) / 60 + (vnoise(x / 4, y / 5, 6220) > 0.74 ? 1 : 0), x, y); });
      cast.newwineTailor = { ...two, x: 350, y: 242, dir: -1, hand: v < 2.6 ? [9, -16] : [4, -20], look: v < 2.6 ? 'ahead' : 'down' };
    } else {
      cast.newwineVintner = { ...two, old: true, x: n === 539 ? 300 : 338, y: 242, dir: -1, look: n === 537 && v > 2.4 ? 'down' : 'ahead', hand: n === 537 ? (v < 2.4 ? [9, -13] : [4, -20]) : n === 538 ? [8, -15] : null, smile: n >= 538, ...(n === 539 ? { hold: undefined, held: (Q, x, y) => { Q.rect(x - 3, y - 6, 7, 6, 0xe0a868); Q.rect(x - 2, y - 6, 5, 2, 0x842444); Q.rect(x - 1, y, 3, 3, 0xb07c50); }, hand: v > 1.4 ? [5, -21] : [7, -13] } : {}) };
      const OLD = [0xd0b094, 0xa07c6c, 0x74585a, 0x4c3c48], NEW = [0xf4bc80, 0xd08c58, 0x9c6048, 0x6c4040];
      if (n === 537) { const b = clamp((v - 2.4) / 0.6, 0, 1); skin(P, 292, 240, 1 - b * 0.7, OLD, b); if (b > 0) for (let i = 0; i < 60; i++) { const u = v - 2.4 - h2(i, 6231) * 0.3, a = -0.4 - h2(i, 6232) * 2.4, sp = 26 + h2(i, 6233) * 60, x = 292 + Math.cos(a) * sp * u, y = 230 + Math.sin(a) * sp * u + 70 * u * u; if (u > 0 && y < 242) P.rect(x, y, 2, 2, WINE[i % 3]); } const pool = clamp((v - 2.8) / 3, 0, 1); P.ellipse(292, 243, 40 * pool, 5 * pool, (x, y) => WINE[(vnoise(x / 9, y / 2 + t * 0.2, 6234) > 0.55 ? 1 : 2)]); }
      if (n === 538) [236, 266, 296].forEach((x, i) => { const fill1 = clamp((v - 0.4 - i * 1) / 1, 0, 1); skin(P, x, 242, fill1, NEW, 0); if (fill1 > 0 && fill1 < 1) P.rect(x - 1, 190, 2, 36, WINE[1]); f.light(x, 226, 30, fill1 * 0.5, 1); });
      if (n === 539) { skin(P, 236, 242, 1, NEW, 0); skin(P, 266, 244, 1, NEW, 0); cast.wguest = { ...two, person: 'nahor', x: 344, y: 244, dir: -1, hand: v > 3 ? [6, -21] : [8, -13] }; }
    }
    D.drawCast(f, s, A.mem, cast, { newwineTailor: 350, newwineVintner: 338, wguest: 390 }, { fade: 0.7 });
  }

  // ---------------------------------------------------------------- the corn, from below
  const EAR = [0xfffcc0, 0xffe07c, 0xecb04c, 0xb87838, 0x7c4c34];
  function ear(L, x, y, z, lean, cols, seed) {                       // a stalk with its ear bent over, grain by grain
    const at = (j) => [x + lean * (j / 100) ** 2 * 40, y - j * z];
    for (let j = 0; j < 150; j += 0.4) { const [a, b] = at(j); for (let d = -z * 0.9; d <= z * 0.9; d++) L.put(a + d, b, cols[d < 0 ? 2 : 3]); }
    for (let q = 0; q < 2; q++) { const j0 = 40 + q * 44; for (let i = 0; i < 60; i++) { const u = i / 60, [a, b] = at(j0 + u * 20), side = q ? 1 : -1, w = z * 2.2 * Math.sin(u * 3.1) + 0.6; for (let d = 0; d < w; d++) L.put(a + side * u * 24 * z + d * side * 0.3, b - Math.sin(u * 2.6) * 12 * z + d, cols[d < w * 0.4 ? 1 : 3]); } }
    for (let r = 0; r < 13; r++) for (const side of [-1, 1]) { const [a, b] = at(150 + r * 3.4), gx = a + side * z * 1.7, gy = b, rz = z * (1.9 - Math.abs(r - 5) * 0.09); for (let q = 0; q < 26 * z; q++) L.put(gx + side * q * 0.32, gy - q * 0.95, cols[q % 7 < 5 ? 1 : 0]); L.ellipse(gx, gy, rz, rz * 1.55, (px, py) => pick(cols, 1.3 + (px - gx) / rz * 0.8 + (py - gy) / rz * 0.6 + (h2(r, seed) - 0.5) * 0.5, px, py)); }
  }
  function paintCorn(k) {
    const far = k.layer(560, 120), mid = k.layer(600, 120), near = k.layer(600, 100), front = k.layer(560, 330);
    D.paintRange(far, { ridge: (x) => 40 + Math.sin(x / 62) * 11 + Math.sin(x / 19) * 2, cols: [0xe8dca4, 0xc4bc88, 0x9ca080, 0x7c8878], foot: 0xf8e8b0, grain: 32, seed: 6301 });
    D.paintBarley(mid, 900, 74, 1, [0xfff4b0, 0xf0cc70, 0xcc9848, 0x94683c], 6302); D.paintBarley(near, 520, 78, 1.5, [0xffec98, 0xe8b858, 0xb87c3c, 0x7c5034], 6303);
    [[18, 1.7, 0.1], [58, 1.4, -0.1], [92, 1.15, 0.22], [418, 1.2, -0.26], [452, 1.5, 0.06], [496, 1.8, -0.14], [540, 1.5, 0.04], [128, 0.95, 0.1], [386, 0.95, -0.1]].forEach(([x, z, lean], i) => ear(front, x, 332, z, lean, i % 2 ? [0xffe89c, 0xe8b454, 0xac7038, 0x744630, 0x4c2f2c] : EAR, i));
    const floor = k.layer(480, 60); fill(floor, 0, 0, 480, 60, (x, y) => pick([0xf0c070, 0xc48c50, 0x90603c, 0x644434], 0.6 + y / 22 + (vnoise(x / 3, y / 3, 6305) - 0.5) * 2.4, x, y));
    return { far, mid, near, front, floor };
  }
  function corn(f, s, A, t, v, n) {
    const C = A.corn, P = f.at(1), two = { scale: 1.7 }, cast = {}, gust = Math.sin(t * 0.8) + Math.sin(t * 1.9) * 0.4;
    f.camera(0); D.shine(f, 262, 104, { r: 20, halo: 260, cols: [0xfffce0, 0xffe890] }); f.layer(C.far, 0.05, { x: -40, y: 122 });
    const Y = 224; f.layer(C.mid, 1, { x: -60 + Math.round(gust), y: 98 }); f.layer(C.floor, 1, { y: 214 });
    const walk = n === 601;
    cast.cjesus = { ...two, person: 'jesus', x: walk ? (v < 0.3 ? 170 : 262) : 262, y: Y, dir: n >= 602 ? 1 : 1, hand: n === 605 ? [7, -19] : n === 602 && v > 3 ? [7, -13] : null };
    [['cpeter', 'peter', -34], ['candrew', 'andrew', -62], ['cjohn', 'john', -92]].forEach(([key, who, dx], i) => { cast[key] = { ...two, person: who, x: walk && v < 0.3 ? 170 + dx : 262 + dx, y: Y + 3 + i * 2, dir: n === 602 && v > 1 ? 1 : walk && v > 3.6 ? (i % 2 ? 1 : -1) : 1, look: walk && v > 3.6 ? 'down' : 'ahead', hand: walk && v > 3.6 ? (Math.floor(v * 3 + i) % 2 ? [6, -13] : [5, -15]) : null }; });
    if (n === 602 || n === 605) { cast.newwinePhariseeA = { ...two, turban: WHITE, x: n === 602 && v < 0.3 ? 440 : 334, y: Y + 2, dir: -1, hand: n === 602 ? [9, -16] : null, look: n === 605 ? 'down' : 'ahead' }; cast.newwinePhariseeB = { ...two, turban: WHITE, x: n === 602 && v < 0.3 ? 460 : 364, y: Y + 6, dir: -1 }; }
    f.light(262, 196, 100, n === 605 ? 0.9 : 0.4, 1);
    D.drawCast(f, s, A.mem, cast, { cjesus: 170, cpeter: 136, candrew: 108, cjohn: 78, newwinePhariseeA: 440, newwinePhariseeB: 460 }, { fade: 0.6, walk: () => ({ pace: 30, max: 4 }) });
    f.layer(C.near, 1, { x: -60 + Math.round(gust * 1.5), y: 200 });
    f.layer(C.front, 1.1, { x: -40 + Math.round(gust * 2.4), y: -50 });
    if (walk && v > 3.6) for (let i = 0; i < 14; i++) { const u = D.mod(h2(i, 6311) + t * 0.5, 1); P.rect(176 + h2(i, 6312) * 60 + u * 14, 196 + u * 20, 2, 1, 0xfff4b0); }
  }
  function shewbread(f, s, A, t, v, n) {
    const H = A.shrine, P = f.at(1), two = { scale: 2 }, cast = {};
    f.camera(0); D.overcast(f); f.layer(H.room, 1, { tint: [0.5, 0.46, 0.62] });
    D.place(f, H.lampstand, 80, 230); D.drawLamps(P, t, 80, 230); f.warmColor = [1, 0.78, 0.44]; f.light(80, 170, 150, 0.95, 1);
    D.place(f, H.table, 300, 236); f.light(300, 204, 100, 0.85, 1);
    cast.newwinePriest = { ...two, person: 'eleazar', cloth: [0xfcf8ec, 0xe4dcc8, 0xb4aa98], turban: WHITE, x: 346, y: 242, dir: -1, hand: n === 604 ? [9, -13] : [7, -16] };
    cast.sdavid = { ...two, person: 'david', x: n === 603 && v < 0.3 ? 130 : 244, y: 244, dir: n === 604 && v > 2.6 ? -1 : 1, look: n === 603 && v > 2 ? 'down' : 'ahead', ...(n === 604 ? { held: (Q, x, y) => { Q.ellipse(x, y - 1, 7, 3, 0xe0a050); Q.ellipse(x - 1, y - 2, 5, 1.5, 0xfcd890); } } : { hand: v > 2 ? [3, -10] : null }) };
    ['jonathan', 'jabal'].forEach((who, i) => { cast[`men${i}`] = { ...two, person: who, x: (n === 603 && v < 0.3 ? 90 : 200) - i * 34, y: 246 + i * 4, dir: 1, look: 'ahead', hold: i ? 'staff' : undefined, hand: n === 604 && v > 3 && !i ? [8, -14] : null }; });
    D.drawCast(f, s, A.mem, cast, { newwinePriest: 346, sdavid: 130, men0: 90, men1: 56 }, { fade: 0.7, walk: () => ({ pace: 36, max: 3.4 }) });
  }

  // ---------------------------------------------------------------- the hall with the lattice
  const cell = (x, y) => { // an eight-pointed net of bars: true where there is wood
    const m = D.mod(x, 24) - 12, q = D.mod(y, 24) - 12, a = Math.abs(m), b = Math.abs(q);
    return Math.abs(Math.max(a, b) - 7) < 1 || Math.abs(a + b - 11) < 1.2 || (a < 1 && b > 9) || (b < 1 && a > 9) || Math.abs(a - b) < 0.8 && a > 8;
  };
  function paintLattice(k) {
    const L = k.layer(480, 270), C = [0xf8fcf0, 0xd0e4dc, 0x98b8bc, 0x688c9c, 0x486478, 0x32465c, 0x222f48], BAY = [[60, 160], [190, 290], [320, 420]];
    fill(L, 0, 0, 480, 270, (x, y) => {
      if (y > 204) { const p = (y - 204) / 66, sx = (x - 240) / (1 + p * 0.9) + 240, bay = BAY.some(([a, b]) => sx > a && sx < b), lit = bay && !cell(sx * 1, (y - 204) * 1.5 / (1 + p * 0.4)); return pick(C, (lit ? 0.4 + p * 0.5 : bay ? 3 : 3.8) + (vnoise(x / 26, y / 6, 6401) - 0.5) * 0.7, x, y); }
      for (const [a, b] of BAY) { const cx = (a + b) / 2, r = (b - a) / 2, dx = Math.abs(x - cx), d = y < 82 ? Math.hypot(dx / r, (y - 82) / 56) : dx / r; if (d < 1 && y < 190) return cell(x - cx, y - 100) || d > 0.95 ? pick(C, 4.4 + (x - cx) / r, x, y) : null; if (d < 1.13 && y < 196) return pick(C, 2.2 + (h2(Math.floor(y / 12), cx) - 0.5), x, y); }
      return pick(C, 3.6 + stone(x, y, 14, 30, 6402) * 0.8 + (y > 190 ? -1.2 : 0) + (y < 30 ? 0.8 : 0), x, y);
    });
    return L;
  }
  function lattice(f, s, A, t, v, n) {
    const P = f.at(1), two = { scale: 2 }, cast = {}, X = 232;
    f.camera(0); D.overcast(f); { const Q = f.at(0, { sky: true }); for (let i = 0; i < 9; i++) { const x = 50 + i * 46 + Math.sin(t * 0.5 + i) * 4; Q.ellipse(x, 176 - (i % 3) * 12, 26, 22, i % 2 ? 0x8cc0a0 : 0xa4d0b0); } }
    f.layer(A.lattice, 1); f.warmColor = n === 610 ? [1, 0.9, 0.62] : [0.8, 1, 0.94]; f.light(240, 226, 170, n === 611 ? 0.2 : 0.55, 1);
    const mx = n <= 607 ? 118 : 276;
    if (n < 611) {
      cast.ljesus = { ...two, person: 'jesus', x: X, y: 240, dir: n === 606 || n === 607 ? -1 : n === 610 && v < 2.6 ? (Math.floor(v / 0.9) % 2 ? -1 : 1) : 1, hand: n === 606 ? [8, -14] : n === 608 ? [9, -17] : n === 609 ? [5, -20] : n === 610 && v > 2.6 ? [9, -14] : null };
      const open = n === 610 && v > 3.4; cast.newwineWithered = { ...two, x: mx, y: n <= 607 ? 250 : 242, dir: n <= 607 ? 1 : -1, pose: n <= 607 ? 'sit' : 'stand', look: n === 610 && v > 3.6 ? 'down' : 'ahead', smile: open, hand: open ? [9, -18] : n === 610 && v > 2.8 ? [6, -14] : [2, -10] };
      if (n === 610) f.light(mx - 16, 206, 90, clamp((v - 3) / 1.2, 0, 1) * 0.75, 1);
      f.light(mx, 216, 60, n === 607 ? 0.5 : 0.35, 1);
      D.drawCrowd(f, s, A.mem, 'sabbathers', 12, (i) => ({ x: [22, 44, 66, 88, 150, 172, 34, 60, 86, 154, 180, 12][i], y: [240, 244, 238, 246, 246, 238, 260, 262, 258, 262, 258, 256][i], scale: 2, dir: 1, pose: 'sit', look: n === 610 && v > 3.6 && i % 2 ? 'up' : 'ahead', hand: n === 610 && v > 3.8 && i % 3 === 0 ? [7, -20] : null }), {});
    }
    [['lphA', 380, 236, 'newwinePhariseeA'], ['lphB', 410, 246, 'newwinePhariseeB'], ['lphC', 440, 238, 'draughtScribeC']].forEach(([key, x, y, person], i) => { const c = n === 611; cast[key] = { ...two, person, turban: WHITE, x: c ? [214, 246, 280][i] : x, y: c ? 244 : y, dir: c ? (i === 2 ? -1 : i === 0 ? 1 : v % 4 < 2 ? 1 : -1) : -1, pose: 'stand', look: n === 609 ? 'down' : 'ahead', hand: n === 607 ? [4, -16] : c ? (Math.floor(v * 1.2 + i) % 3 === 0 ? [7, -18] : [6, -14]) : null }; });
    D.drawCast(f, s, A.mem, cast, { ljesus: X, newwineWithered: 118, lphA: 380, lphB: 410, lphC: 440 }, { fade: 0.7, walk: () => ({ pace: 40, max: 4 }) });
  }

  // ---------------------------------------------------------------- the mountain
  const SUMMIT = [180, 92], FLANK = (x) => (x < SUMMIT[0] ? SUMMIT[1] + (SUMMIT[0] - x) ** 1.12 * 0.62 : SUMMIT[1] + 8 + (x - SUMMIT[0]) ** 1.05 * 0.36) + Math.sin(x / 17) * 2 + Math.sin(x / 7) * 0.8 - (Math.abs(x - SUMMIT[0]) < 12 ? 0 : 0);
  function paintMount(k) {
    const L = k.layer(480, 270), far = k.layer(560, 90), R = [0xfff4dc, 0xe0ccb8, 0xb4a0a0, 0x84788c, 0x5c5874, 0x40405c], G = [0xd0d890, 0x94ac68, 0x647f50, 0x44603f];
    D.paintRange(far, { ridge: D.ridge(6501, 44, 24, 120, 0.4), cols: [0xc8d0d8, 0x9cacc4, 0x7890b0, 0x607898], foot: 0xf0dcc4, grain: 26, seed: 6501 });
    fill(L, 0, 80, 480, 270, (x, y) => { const top = FLANK(x), d = y - top; if (d < 0) return null; const spur = vnoise((x + d * 0.5) / 16, y / 44, 6502) + vnoise((x - d * 0.3) / 6, y / 18, 6503) * 0.4, lit = x > SUMMIT[0] - d * 0.3 + (spur - 0.7) * 60; return pick(R, (lit ? 0.7 : 2.6) + (spur - 0.7) * 2.4 + (d < 2 ? -0.8 : 0) + (D.mod(d + x * 0.2, 27) < 2 ? 0.7 : 0), x, y); });
    for (let i = 0; i < 130; i++) { const x = h2(i, 6505) * 480, d = 26 + Math.pow(h2(i, 6506), 0.7) * 150, y = FLANK(x) + d, q = 1.6 + d / 26; L.ellipse(x, y - 80 - q + 80, q * 1.5, q, (px, py) => pick(G, 0.9 + (px - x) / q * -0.6 + (py - y + q) / q * 0.9, px, py)); L.rect(x - q, y, q * 3, 1, 0x5c5874); }
    return { L, far };
  }
  function mount(f, s, A, t, v, n) {
    const M = A.mount, P = f.at(1), [sx, sy] = SUMMIT, night = n === 612, cast = {};
    f.camera(0);
    if (night) { // the stars wheel round the pole all night, drawing their tracks
      D.overcast(f); const Q = f.at(0, { sky: true }), turn = v * 0.055, len = clamp(v / 9, 0.02, 1) * 0.55;
      for (let i = 0; i < 170; i++) { const r = 10 + Math.pow(h2(i, 6511), 0.7) * 330, a0 = h2(i, 6512) * 6.283 + turn, steps = Math.ceil(len * r / 1.6) + 1, c = h2(i, 6513); for (let q = 0; q <= steps; q++) { const a = a0 - (q / steps) * len, x = sx + 60 + Math.cos(a) * r, y = 58 + Math.sin(a) * r; if (x < 0 || x > 480 || y < 0 || y > 262) continue; const k = 1 - q / (steps + 1); Q.put(x, y, c > 0.8 ? D.mixc(0x182c54, 0xffe0b0, k * 0.9) : D.mixc(0x10244c, 0xd4e4ff, k * (0.4 + c * 0.6))); } }
    } else { D.shine(f, 404, 92, { r: 13, halo: 200 }); D.drift(f, t, A.cloud, 0.06, 1.6, { x: -90, y: 40 }); }
    f.layer(M.far, 0.05, { x: -40, y: 150 }); if (!night) D.flock(P, t, 6, 60, 0x747c94);
    f.layer(M.L, 1);
    const feet = (x) => Math.round(FLANK(x) + 3), J = sx + 6;
    if (night) { D.person(D.scaled(P, J, feet(J), 1.4), J, feet(J), { who: 'jesus', dir: 1, pose: v % 7 < 4.5 ? 'kneel' : 'stand', look: 'up', hand: [6, -17], wind: Math.sin(t) }); f.warmColor = [1, 0.9, 0.66]; f.light(J, feet(J) - 14, 60, 1, 1); } else {
      cast.mjes = { person: 'jesus', scale: 1.4, x: J, dir: 1, hand: n === 613 ? [8, -19] : [8, -15] };
      f.light(J, feet(J) - 16, 60, 0.6, 1);
      const named = n === 613 ? 0 : n === 614 ? 6 : n === 615 ? 10 : 12, from = n === 614 ? 0 : n === 615 ? 6 : 10;
      TWELVE.forEach((who, i) => { const x = J + 28 + i * 21 - (i % 2) * 7, start = Math.min(462, x + 150), k = n === 613 ? 0 : i < from ? 1 : i < named ? clamp((v - 0.4 - (i - from) * 0.6) / 0.5, 0, 1) : 0; cast[`m${who}`] = { person: who, scale: 1.4, x: n === 613 && v < 0.3 ? start : x, dir: k > 0 && i === 11 ? 1 : -1, look: k > 0 && k < 1 ? 'up' : i === 11 && k ? 'down' : 'ahead', hand: k > 0 && k < 1 ? [4, -14] : null }; if (k > 0) f.light(x, feet(x) - 16, 26, k * (i === 11 ? 0.15 : 0.55), 1); });
    }
    if (!night) D.drawCast(f, s, A.mem, cast, { mjes: J, ...Object.fromEntries(TWELVE.map((w, i) => [`m${w}`, Math.min(462, J + 176 + i * 21)])) }, { feet, fade: 0.8, walk: () => ({ pace: 26, max: 5 }) });
  }

  D.scene({
    id: 'newwine',
    textArea: 'top',
    verses: {
      '5:27': 'A toll booth halfway over a great bridge. Levi looks up from his coins; Jesus has stopped, with a hand held out.',
      '5:28': 'He gets up, coins falling, and leaves it all on the table, and follows him over.',
      '5:29': 'Night, and a huge tree hung with lamps. Levi’s friends sit down to a feast, with Jesus in the middle.',
      '5:30': 'Two Pharisees stand outside the light and point, asking Peter why.',
      '5:31': 'A sick man sits at the edge of the light, and someone stoops to look after him.',
      '5:32': 'A tax collector comes in out of the dark, his hand on his heart.',
      '5:33': 'The Pharisees ask why no one here is fasting.',
      '5:34': 'A bridegroom and his bride dance in front of the table.',
      '5:35': 'The lamps go out, one after another, and the middle place is empty.',
      '5:36': 'In a cellar an old coat hangs on a line, with a bright new patch that tears away from it.',
      '5:37': 'New wine in an old skin: it swells, and splits, and the wine runs over the floor.',
      '5:38': 'New skins, filled one by one, and every one holds.',
      '5:39': 'An old man lifts his cup of the old, and will not have any other.',
      '6:1': 'Corn as high as the sky, the sun behind it. The disciples walk through, picking ears and rubbing them in their hands.',
      '6:2': 'Pharisees come through the corn and point at them.',
      '6:3': 'Long ago, in the gold and dark of the holy place: David comes in, hungry, with his men.',
      '6:4': 'The priest gives him the bread from the table, and he turns to share it.',
      '6:5': 'In the corn Jesus lifts his hand, with the whole sun behind him.',
      '6:6': 'A cool hall behind a wall of lattice. Among the people sits a man with his hand curled against him.',
      '6:7': 'In the corner the scribes watch.',
      '6:8': 'Jesus holds out his hand, and the man gets up and stands in the middle, in the patterned light.',
      '6:9': 'He asks them one question. They look at the floor.',
      '6:10': 'He looks round at them all; then the man stretches out his hand, and it opens.',
      '6:11': 'The hall is empty and dim, and three men put their heads together.',
      '6:12': 'All night, small on a mountaintop, he prays, while the stars wheel over him.',
      '6:13': 'Morning. He calls, and they climb up to him along the ridge.',
      '6:14': 'Light falls on them one at a time: Peter, Andrew, James, John, Philip, Bartholomew.',
      '6:15': 'Matthew, Thomas, James, and Simon the Zealot.',
      '6:16': 'Judas the brother of James; and last, with his face turned away, Judas Iscariot.',
    },
    setup(k) {
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 6601, [0xffffff, 0xfcf4ec, 0xe4e4e8, 0xc4d0dc], 0.4);
      return { mem: {}, cloud, bridge: paintBridge(k), feast: paintFeast(k), cellar: paintCellar(k), corn: paintCorn(k), shrine: D.paintHolyPlace(k), lattice: paintLattice(k), mount: paintMount(k), stars: D.makeStars(150, 520, 160) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = abs(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { bridge: 130, feast: 140, cellar: 200, corn: 150, shewbread: 200, lattice: 180, mount: 190 }[where], 2);
      f.haze = where === 'feast' ? 0.12 : 0.09; f.wash = 0.45;
      ({ bridge, feast, cellar, corn, shewbread, lattice, mount })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'corn') for (let i = 0; i < 46; i++) { const u = D.mod(h2(i, 6611) + t * 0.04, 1); f.blend(h2(i, 6612) * 480 + Math.sin(t * 0.6 + i) * 12, 220 - u * 130, 0xfffcd0, 0.9 * Math.sin(u * 3.1)); }
      if (A.where === 'cellar') D.shaft(f, t, 300, 246, 0.6, { spread: 50, lean: 170, color: 0xfff0c4 });
      if (A.where === 'lattice') for (const x of [110, 240, 370]) D.shaft(f, t, x, 250, n === 611 ? 0.12 : 0.4, { spread: 50, lean: 0, color: n === 610 ? 0xfff0b8 : 0xe0fff0 });
      if (A.where === 'feast') for (let i = 0; i < 26; i++) { const u = D.mod(h2(i, 6621) + t * 0.05, 1), a = Math.max(0, Math.sin(t * 1.4 + i * 2)); if (n !== 535) f.blend(60 + h2(i, 6622) * 370 + Math.sin(t * 0.5 + i) * 16, 230 - u * 110, 0xf4ffa0, a); }
    },
  });
})(globalThis.Diorama);
