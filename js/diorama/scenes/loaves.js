// Matthew 14. Herod's hall: a black polished floor with a row of flames standing in it upside down, a girl dancing in the one pool of
// light, and low in the wall the bars of a cell. A ridge at grey dawn, where a wrapped body is carried. One enormous green hillside with
// five thousand people sitting on it as small as seeds. Then night on the water, swell behind swell, and a light walking over it.
// Its own: scale. The hill and the sea are the same shape, and he is small and bright on both.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const placeOf = (n) => (n <= 11 ? 'hall' : n === 12 || n === 23 ? 'ridge' : n <= 22 ? 'hill' : n <= 33 ? 'sea' : 'palms');
  const Q_ = D.PEOPLE;
  Q_.loafHerod = { ...Q_.haran, cloth: [0xe8a848, 0xb87434, 0x7c4830] };
  Q_.loafQueen = { ...Q_.hagar, cloth: [0xc84c5c, 0x8c2c44, 0x581c30] };
  Q_.loafDancer = { ...Q_.daughter, cloth: [0xfce8b8, 0xf0b878, 0xc07c5c] };
  Q_.loafGuard = { ...Q_.lot, cloth: [0x8c5c5c, 0x60404c, 0x3c2c3c] };
  const GOLD = [0xf4d070, 0xc89038], STEEL = [0xd8dce8, 0x808ca8];

  const SKIES = {
    feast: { cols: [0x120c18, 0x1c121e, 0x281826, 0x34202c, 0x402832], amb: [0.92, 0.7, 0.7] },
    cell: { cols: [0x0a0c18, 0x10121e, 0x181826, 0x201c2c, 0x282232], amb: [0.46, 0.42, 0.56] },
    grief: { cols: [0x3c4860, 0x68748c, 0x9c9ca8, 0xc8b8b0, 0xe8d0b8], amb: [0.62, 0.64, 0.74] },
    noon: { cols: [0x3c84bc, 0x74b0d0, 0xb4d8dc, 0xe8f0d8, 0xfcf8dc], amb: [1.06, 1.04, 0.96] },
    even: { cols: [0x5078ac, 0x98a8b8, 0xe8c89c, 0xffdc88, 0xfff0ac], amb: [1.06, 0.95, 0.74] },
    bless: { cols: [0x6c7cac, 0xc0a8a4, 0xfcd084, 0xffe894, 0xfff8c4], amb: [1.12, 0.98, 0.74] },
    late: { cols: [0x34386c, 0x7c608c, 0xd08480, 0xfcb074, 0xffdc94], amb: [0.88, 0.72, 0.7] },
    alone: { cols: [0x0c1434, 0x1c2854, 0x3c4478, 0x74688c, 0xb0889c], amb: [0.46, 0.5, 0.74] },
    gale: { cols: [0x060a18, 0x0c1428, 0x14223c, 0x203450, 0x304a64], amb: [0.44, 0.54, 0.7] },
    still: { cols: [0x050c24, 0x0c1a40, 0x163060, 0x2c5080, 0x5880a0], amb: [0.6, 0.7, 0.92] },
    dawn: { cols: [0x2c4880, 0x7880ac, 0xe0a8a0, 0xffd08c, 0xfff0b0], amb: [0.96, 0.86, 0.82] },
    grove: { cols: [0x3c90b8, 0x7cc0cc, 0xc0e0d4, 0xf4f0cc, 0xfff8d4], amb: [1.06, 1.02, 0.92] },
  };
  const skyOf = (n) => (n <= 2 ? 'feast' : n <= 5 ? 'cell' : n <= 9 ? 'feast' : n === 10 ? 'cell' : n === 11 ? 'feast' : n === 12 ? 'grief' : n <= 14 ? 'noon' : n <= 18 ? 'even' : n === 19 ? 'bless' : n === 20 ? 'even' : n <= 22 ? 'late'
    : n === 23 ? 'alone' : n <= 31 ? 'gale' : n === 32 ? 'still' : n === 33 ? 'dawn' : 'grove');

  // ---------------------------------------------------------------- Herod's hall
  const EDGE = 200, BARS = [58, 150, 76, 50];
  function paintHall(k) {
    const wall = k.layer(480, EDGE), floor = k.layer(480, 270 - EDGE), C = [0xd87858, 0x9c4848, 0x6c3040, 0x442234, 0x2a1828, 0x18101c];
    for (let y = 0; y < EDGE; y++) for (let x = 0; x < 480; x++) {
      const [bx, by, bw, bh] = BARS, cell = x > bx && x < bx + bw && y > by && y < by + bh && (y > by + 18 || Math.hypot((x - bx - bw / 2) / (bw / 2), (y - by - 18) / 18) < 1);
      if (cell) { const d = Math.hypot((x - 74) / 40, (y - 170) / 40); wall.put(x, y, pick([0x7c98b8, 0x4c6488, 0x30405f, 0x1c2640, 0x10162a], 0.9 + d * 1.8 + (vnoise(x / 8, y / 6, 1101) - 0.5), x, y)); continue; }
      const c = Math.floor(y / 20), wide = 54, xx = x + (c % 2) * 27, glow = Math.min(...[40, 170, 300, 430].map((q) => Math.hypot((x - q) / 70, (y - 128) / 60)));
      let tone = 1.5 + clamp(glow, 0, 2.4) * 1.3 + (h2(Math.floor(xx / wide), c + 1102) - 0.5) * 0.5 + (y % 20 === 0 || xx % wide === 0 ? 0.6 : 0);
      if (y > 92 && y < 102) tone = 1 + ((x + (y > 96 ? 6 : 0)) % 12 < 6 ? 0 : 1.6);                           // a painted band
      wall.put(x, y, pick(C, tone, x, y));
    }
    // great hangings, looped between the pillars
    for (const x0 of [-30, 100, 230, 360]) for (let i = 0; i < 130; i++) { const u = i / 130, sag = Math.sin(u * Math.PI) * 38; for (let j = 0; j < 40 + sag * 0.5; j++) wall.put(x0 + i, sag + j - 14, pick([0xc83c4c, 0x942c40, 0x601c34, 0x3c1428, 0x240c1c], 1 + Math.sin(j / 5 + u * 9) * 0.9 + (j > 36 + sag * 0.5 ? -1.4 : 0) + Math.abs(u - 0.5) * 1.6, x0 + i, j)); }
    for (const cx of [105, 235, 365]) for (let y = 0; y < EDGE; y++) for (let d = -9; d <= 9; d++) wall.put(cx + d, y, pick(C, 1.2 + Math.abs(d) / 5 + (d > 3 ? 1 : 0) + (y > EDGE - 10 ? -0.6 : 0) + (Math.abs(d) % 4 === 0 ? 0.5 : 0), cx + d, y));
    for (let y = 0; y < floor.h; y++) for (let x = 0; x < 480; x++) floor.put(x, y, y < 2 ? 0x5c3444 : pick([0x3c2434, 0x281a2a, 0x1a1220, 0x120c18], 0.6 + y / 40 + (D.mod(x - 240, 50 + y) < 1 || Math.abs(y % 23) < 1 ? 0.8 : 0) + (vnoise(x / 30, y / 7, 1104) - 0.5), x, y));
    return { wall, floor };
  }
  function hall(f, s, A, t, v, n) {
    let veil = null; const H = A.hall, P = f.at(1), two = { scale: 2 }, dim = s.track('dim', n >= 3 && n <= 5 ? 0.42 : n === 10 ? 0.12 : 1, 2), cast = {}, up = {};
    f.camera(0);
    f.layer(H.wall, 1); f.layer(H.floor, 1, { y: EDGE });
    // John, behind the bars low in the wall
    const cellLight = s.track('cell', n === 3 || n === 4 || n === 5 ? 1 : n === 10 && v < 3.4 ? 0.8 : n > 10 || n === 10 ? 0 : 0.22, 1.4);
    if (n < 11 && !(n === 10 && v > 5)) D.person(D.scaled(P, 96, 200, 1.5), 96, 200, { who: 'baptist', dir: n === 3 ? -1 : 1, look: n === 4 ? 'ahead' : n === 5 ? 'up' : 'down', hand: n === 4 && v > 0.8 ? [8, -19] : null });
    const [bx, by, bw, bh] = BARS; for (let x = bx + 8; x < bx + bw; x += 11) for (let y = by; y < EDGE; y++) { const top = by + 18 - 18 * Math.sqrt(Math.max(0, 1 - ((x - bx - bw / 2) / (bw / 2)) ** 2)); if (y > top) { P.put(x, y, 0x6c7488); P.put(x + 1, y, 0x343a50); P.put(x + 2, y, 0x1c2030); } }
    P.rect(bx, by + 26, bw, 3, 0x40465c);
    f.light(94, 178, 74, cellLight * 1.05, 1);
    // the row of lamps, burning on the wall and again in the floor
    for (const x of [40, 170, 300, 430]) { P.rect(x - 1, 134, 3, 18, 0x5c3440); P.rect(x - 8, 130, 17, 4, 0xe0a048); P.rect(x - 6, 134, 13, 2, 0x8c5434); D.fire(P, t + x, x, 130, 6, 19, 0.2 + dim * 0.8); f.light(x, 120, 96, dim * (0.8 + 0.05 * Math.sin(t * 7 + x)), 1); }
    // the couch on its dais, to the right
    P.rect(318, 188, 150, 12, 0x3c2434); P.rect(318, 188, 150, 2, 0xd8944c); P.rect(330, 172, 112, 9, 0x9c3048); P.rect(330, 172, 112, 2, 0xe87868); for (const x of [332, 436]) P.rect(x, 180, 5, 9, 0xd8944c);
    const sad = n === 9 || n === 10 || n === 11;
    cast.loafHerod = { ...two, x: 362, y: 190, dir: -1, pose: n === 7 && v > 1 ? 'stand' : 'sit', turban: GOLD, look: sad ? 'down' : 'ahead', hand: n === 2 && v > 0.6 ? [7, -15] : n === 7 && v > 1.4 ? [8, -20] : n === 9 && v > 3 ? [8, -13] : n === 4 ? [6, -14] : null };
    cast.loafQueen = { ...two, x: 410, y: 190, dir: -1, pose: 'sit', turban: GOLD, hand: n === 4 && v > 2 ? [6, -16] : n === 8 && v < 2.4 ? [7, -18] : null };
    if (n <= 2) [['amram', 262], ['gideon', 236]].forEach(([w, x], i) => { cast[`sv${i}`] = { ...two, person: w, x, y: 226 + i * 6, dir: 1, look: n === 2 ? 'ahead' : 'down' }; });
    if (n === 5) D.drawCrowd(f, s, A.mem, 'fear', 18, (i) => ({ x: Math.round(176 + h2(i, 1111) * 110), y: Math.round(216 + h2(i, 1112) * 22), dir: 1, look: 'ahead', hand: i % 3 === 0 ? [6, -19] : null }), {});
    if (n >= 6 && n !== 10) for (const [i, w, x, y] of [[0, 'nahor', 146, 204], [1, 'laban', 168, 208], [2, 'terah', 316, 212], [3, 'jared', 24, 236], [4, 'bethuel', 48, 244]]) cast[`g${i}`] = { ...two, person: w, x, y: y + 6, dir: x < 200 ? 1 : i < 3 ? 1 : 1, pose: 'sit', look: sad ? 'down' : 'ahead', hand: n === 6 && v > 1 && Math.sin(t * 2 + i) > 0 ? [5, -14] : null };
    if (n === 6 || n === 7 || n === 8) {
      // the dance: her veil goes round her
      const dance = n === 6, x = dance ? 240 + Math.sin(v * 1.1) * 34 : n === 8 && v < 2.4 ? 372 : 250, y = 250;
      if (dance) veil = () => { D.person(D.scaled(P, Math.round(x), y, 2), Math.round(x), y, { who: 'loafDancer', dir: Math.sin(v * 2.2) >= 0 ? 1 : -1, hand: [8, -17 + Math.round(Math.sin(v * 2.2) * 5)], pose: 'walk', frame: t * 3, wind: Math.sin(t * 2.2) }); for (let i = 0; i < 70; i++) { const a = t * 3.2 - i * 0.055, r = 20 + i * 0.22; P.glow(x + Math.cos(a) * r, y - 34 + Math.sin(a) * r * 0.3 + Math.sin(i / 8 + t * 3) * 4, [1, 0.62 + i * 0.003, 0.4], 0.9 * (1 - i / 74)); P.glow(x + Math.cos(a) * r, y - 33 + Math.sin(a) * r * 0.3 + Math.sin(i / 8 + t * 3) * 4, [0.9, 0.4, 0.34], 0.8 * (1 - i / 74)); } };
      else cast.loafDancer = { ...two, x, y, dir: 1, look: n === 7 ? 'up' : 'ahead', hand: n === 8 && v > 3.4 ? [7, -13] : null };
      f.light(x, 216, 120, 1.5, 1);
    }
    if (n === 9 || n === 10) { cast.loafGuard = { ...two, x: n === 9 ? (v > 4 ? 214 : 276) : v < 4 ? 168 : 140, y: 240, dir: n === 9 && v < 4 ? 1 : -1, turban: STEEL, hold: 'staff' }; if (n === 9) cast.loafDancer = { ...two, x: 250, y: 252, dir: 1, look: 'ahead' }; f.light(cast.loafGuard.x, 214, 56, n === 10 ? 0.35 : 0.5, 1); }
    if (n === 11) {
      // a dish under a cloth
      const x = v < 3.4 ? 206 : 300; cast.loafDancer = { ...two, x, y: 246, dir: 1, look: 'down', hand: [8, -13], held: (Q, a, b) => { Q.ellipse(a + 4, b, 13, 3, 0xd8a050); Q.ellipse(a + 4, b - 1, 11, 2, 0xf4d48c); Q.ellipse(a + 4, b - 6, 9, 6, (px, py) => (px < a + 2 ? 0xe8dcd8 : 0xa898a8)); } };
      f.light(x + 10, 216, 70, 0.7, 1);
    }
    { const top = {}; for (const key of ['loafHerod', 'loafQueen']) { top[key] = cast[key]; delete cast[key]; } D.drawCast(f, s, A.mem, top, { loafHerod: 362, loafQueen: 410 }, { fade: 0.7 }); }
    f.water(0, EDGE, 480, 270, EDGE, 1);
    if (veil) veil();
    D.drawCast(f, s, A.mem, cast, { sv0: 262, sv1: 236, loafDancer: 250, loafGuard: 276, g0: 146, g1: 168, g2: 316, g3: 24, g4: 48 }, { fade: 0.7, walk: () => ({ pace: 32, max: 4 }) });
    f.light(384, 170, 90, dim * 0.8, 1);
  }

  // ---------------------------------------------------------------- the ridge
  const RIDGE = (x) => 214 - 70 * Math.exp(-(((x - 300) / 130) ** 2)) - 14 * Math.exp(-(((x - 60) / 70) ** 2)) + Math.sin(x / 19) * 1.6;
  function paintRidge(k) {
    const far = k.layer(560, 130), mid = k.layer(560, 110), rock = k.layer(560, 160);
    D.paintRange(far, { ridge: D.ridge(1121, 80, 44, 100, 0.5), cols: [0xb8b8c8, 0x9098b0, 0x707c9c, 0x586488], foot: 0xc8c0c0, grain: 24, seed: 1121 });
    D.paintRange(mid, { ridge: D.ridge(1122, 56, 34, 120, 0.4), cols: [0x8088a0, 0x606c8c, 0x485474, 0x343f5c], foot: 0x9098ac, grain: 26, seed: 1122 });
    D.paintRange(rock, { ridge: (x) => RIDGE(x - 40) - 110, cols: [0x6c7488, 0x464f68, 0x2e3650, 0x1e2438], grain: 18, seed: 1123, strata: 13 });
    return { far, mid, rock };
  }
  function ridge(f, s, A, t, v, n) {
    const R = A.ridge, night = n === 23;
    f.camera(0);
    if (night) { D.drawStars(f, t, A.stars, 1); D.moon(f, 120, 58, 0.3, 10); } else D.shine(f, 360, 150, { r: 9, halo: 130, veil: 0.5 });
    f.layer(R.far, 1, { x: -40, y: 66 }); f.layer(R.mid, 1, { x: -40, y: 116 });
    if (night) { const P = f.at(1); D.drawSea(f, t, 196, [0xc0c8dc, 0x54648c, 0x34446c, 0x1c2848], 0.4); const x = 96, y = 214 + Math.round(Math.sin(t * 1.6)); f.layer(A.tiny.back, 1, { x: x - 14, y: y - A.tiny.deck }); f.layer(A.tiny.front, 1, { x: x - 14, y: y - A.tiny.deck }); f.light(x, y - 4, 16, 0.6, 1); }
    f.layer(R.rock, 1, { x: -40, y: 110 });
    if (night) { const y = Math.round(RIDGE(300)) + 1, P = f.at(1); D.person(P, 300, y, { who: 'jesus', dir: -1, pose: v < 2 ? 'stand' : 'kneel', look: 'up', hand: [5, -14] }); f.light(300, y - 14, 70, 0.95, 1); A.pray = [300, y]; return; }
    const x0 = lerp(120, 250, clamp(v / 9, 0, 1)), P = f.at(1), at = (d) => [Math.round(x0 + d), Math.round(RIDGE(x0 + d)) + 1];
    [[-26, 'thomas'], [26, 'cainan'], [-48, 'bartholomew'], [50, 'amram']].forEach(([d, w], i) => { const [x, y] = at(d); D.person(P, x, y, { who: w, figure: 'mourner', dir: 1, pose: 'walk', frame: t * 2.6 + i, look: 'down', hand: i < 2 ? [d < 0 ? 4 : -2, -12] : null }); });
    const [, ya] = at(-20), [, yb] = at(20); for (let d = -21; d <= 21; d++) { const y = lerp(ya, yb, (d + 21) / 42) - 13 + Math.sin((d + 21) / 42 * 3.1) * 2; for (let j = 0; j < 5; j++) P.put(x0 + d, y + j - 4, j === 0 ? 0xfcf4e8 : j < 3 ? 0xd8ccc8 : 0x9c94a4); P.put(x0 + d, y + 1, 0x5c4844); }
    f.light(x0, RIDGE(x0) - 14, 60, 0.4, 1);
  }

  // ---------------------------------------------------------------- the hill of grass
  const BROW = (x) => 92 + 66 * (1 - D.smooth(clamp((x - 20) / 380, 0, 1))) + Math.sin(x / 47) * 3;
  function paintHill(k) {
    const far = k.layer(560, 110), land = k.layer(560, 270), folk = k.layer(560, 270);
    D.paintRange(far, { ridge: (x) => D.ridge(1131, 70, 34, 96, 0.5)(x) - 26 * Math.exp(-(((x - 110) / 60) ** 2)), cols: [0xd0dce4, 0xa0b8d0, 0x7898bc, 0x5c7ca8], foot: 0xe4e8d8, grain: 22, seed: 1131 });
    const shade = (x, y) => vnoise(x / 90 + y / 50, y / 40, 1132);
    D.paintLand(land, { top: 60, line: (x) => BROW(x - 40), bottom: 270, seed: 1133, swell: 1.6, cols: (x, y) => (shade(x, y) > 0.56 ? [0xecf0a0, 0xc4d870, 0x98bc54, 0x709c48, 0x508040] : [0xc0d47c, 0x94b45c, 0x6c944c, 0x4c7840, 0x365c38]), marks: [['grass', 15, [0xf0f4b0, 0xa0c060, 0x4c7840]], ['grass', 0.5, [0xfffcec, 0xf0e4a8, 0x709c48]]] });
    // the five thousand, in companies by hundreds and by fifties, like beds in a garden
    const CLOTH = [0xf4e8d0, 0xd87c58, 0x7c9cc4, 0xe0b058, 0xa870a0, 0x78a88c, 0xc85c5c, 0xb8a488, 0xfcf8f0, 0x5c7ca8];
    for (let r = 0; r < 9; r++) for (let c = 0; c < 12; c++) {
      const p = r / 8, y0 = 116 + p * p * 92 + p * 18, cx = 40 + c * (44 + p * 10) + (r % 2) * 22 - p * 40, z = 0.8 + p * 1.5; if (y0 < BROW(cx - 40) + 10 || (Math.abs(cx - 40 - 190) < 60 + p * 30 && r > 6)) continue;
      const rows = 3 + (r > 4 ? 1 : 0), per = 8;
      for (let i = 0; i < rows * per; i++) { const x = cx + ((i % per) - per / 2) * (3.6 * z) + (h2(i + c * 31, r) - 0.5) * 2, y = y0 + Math.floor(i / per) * 4 * z + (h2(i, c + r * 17) - 0.5) * 1.6, col = CLOTH[Math.floor(h2(i + c * 7, r * 13 + 5) * 10)], w = Math.max(1, Math.round(z)), hgt = Math.max(2, Math.round(1.9 * z)); if (y < BROW(x - 40) + 4) continue; folk.rect(x, y - hgt, w + 1, hgt, col); folk.rect(x + w, y - hgt, 1, hgt, D.mixc(col, 0x3c3850, 0.4)); folk.rect(x, y - hgt - w, w, w, i % 3 ? 0x5c3c34 : 0xa87054); folk.rect(x + 1, y, w + 2, 1, 0x4c6c3c); }
    }
    return { far, land, folk };
  }
  function hill(f, s, A, t, v, n) {
    const H = A.hill, P = f.at(1), cast = {}, two = { scale: 1.5 }, J = 190, Y = 244;
    f.camera(0);
    const low = n >= 21; D.shine(f, low ? 78 : 104, n <= 14 ? 40 : low ? 122 : n === 19 ? 92 : 84, { r: 11 + (n === 19 ? 3 : 0), halo: 180 });
    D.drift(f, t, A.cloud, 0.07, 1.2, { x: -80, y: 36, reveal: low ? 0.6 : 0.9 });
    f.layer(H.far, 1, { x: -40, y: 60 });
    D.drawSea(f, t, 138, n <= 14 ? [0xf4fff4, 0x80ccd4, 0x48a4bc, 0x2c7c9c] : low ? [0xffe0ac, 0xdc9c8c, 0x946c8c, 0x544870] : [0xfff0b4, 0xc0c8a4, 0x74a4a4, 0x3c7488], 0.12);
    const bx = Math.round(n === 13 ? lerp(-30, 52, clamp(v / 5, 0, 1)) : n === 22 && v > 3 ? lerp(52, 10, clamp((v - 3) / 6, 0, 1)) : 52), by = 160 + Math.round(Math.sin(t));
    f.layer(A.small.back, 1, { x: bx - 22, y: by - A.small.deck }); f.layer(A.small.front, 1, { x: bx - 22, y: by - A.small.deck });
    f.layer(H.land, 1, { x: -40, y: 60 });
    D.place(f, A.tree, 424, 116); D.place(f, A.tree2, 380, 112);
    const sit = s.track('seated', n >= 19 && n <= 21 ? 1 : 0, 3.4), come = s.track('come', n >= 13 && n <= 18 ? (n === 13 ? 0.45 : 0.8) : 0, 3);
    const crowd = Math.max(sit, come); if (crowd > 0) f.layer(H.folk, 1, { x: -40, reveal: crowd, seed: 4 });
    D.windGrass(P, t, [0, 480, 214, 268], [0xf8f8b8, 0xa0c060], { count: 90, seed: 1134 });
    cast.jesus = { ...two, x: n === 13 && v < 3 ? 60 : J, y: Y, dir: n === 15 || n === 16 || n === 17 ? -1 : 1, look: n === 19 && v < 5 ? 'up' : 'ahead', hand: n === 14 ? (v > 1 ? [8, -15] : null) : n === 16 && v > 0.6 ? [7, -14] : n === 18 ? [8, -13] : n === 19 ? (v < 5 ? [6, -20] : [8, -14]) : n === 22 && v > 0.6 ? [8, -17] : null };
    const loaf = (Q, x, y) => { Q.ellipse(x, y - 1, 6, 3, 0xc88448); Q.ellipse(x - 1, y - 2, 4, 1.4, 0xf8d090); };
    if (n === 19) cast.jesus.held = loaf;
    if (n >= 15 && n <= 22) {
      [['peter', 144, 1], ['andrew', 116, 1], ['philip', 92, 1], ['john', 238, -1]].forEach(([w, x, d], i) => { const serve = n === 19 && v > 5.4, away = n === 22; cast[w] = { ...two, x: serve ? [60, 128, 292, 336][i] : n === 20 ? [84, 150, 270, 330][i] : away && v > 1.4 ? 30 + i * 8 : x, y: Y - (i % 2) * 6 + (i === 3 ? 6 : 0), dir: serve ? (i < 2 ? -1 : 1) : away && v > 1.4 ? -1 : n === 20 ? (i % 2 ? 1 : -1) : d, hand: n === 15 && i === 0 && v > 0.6 ? [-6, -15] : n === 17 && i === 1 ? [8, -13] : serve || n === 20 ? [8, -12] : null, look: n === 17 ? 'down' : 'ahead' };
        if (n === 17 && i === 1) cast[w].held = (Q, a, b) => { for (let q = 0; q < 5; q++) { Q.ellipse(a - 5 + (q % 3) * 6, b - 2 - (q > 2 ? 4 : 0), 4, 2.4, 0xc88448); Q.ellipse(a - 6 + (q % 3) * 6, b - 3 - (q > 2 ? 4 : 0), 2.4, 1, 0xf8d090); } Q.rect(a - 9, b + 1, 20, 4, 0x8c6048); };
        if (serve) cast[w].held = loaf;
        if (n === 20) cast[w].held = basket; });
      if (n === 17) { cast.lad = { person: 'son2', scale: 1.1, x: 166, y: Y + 6, dir: 1, look: 'up', held: (Q, a, b) => { Q.rect(a - 5, b, 11, 2, 0xd8e4ec); Q.rect(a - 5, b + 2, 10, 2, 0x7ca0b8); Q.rect(a + 6, b, 2, 4, 0x7ca0b8); } }; }
    }
    if (n === 14) [['sick', 236, 'lie'], ['sick2', 274, 'sit'], ['sick3', 306, 'kneel']].forEach(([key, x, pose], i) => { const up = v > 1.8 + i * 1.3; D.person(D.scaled(P, x, Y + 6 - i * 4, 1.5), x, Y + 6 - i * 4, { who: ['cainan', 'milcah', 'jabal'][i], dir: -1, pose: up ? 'stand' : pose, look: up ? 'up' : 'ahead', hand: up ? [6, -19] : null, blink: !up && i === 0 }); if (up) f.light(x, Y - 14, 34, 0.6, 1); });
    f.light(J, Y - 22, n === 19 ? 150 : 80, n === 19 ? 1.1 : 0.55, 1);
    if (n >= 20 && n <= 21) for (let i = 0; i < 12; i++) { const k = clamp((v + (n === 21 ? 20 : 0)) * 1.4 - i * 0.4, 0, 1); if (k > 0) basket(f.at(1, { reveal: k }), 176 + (i % 6) * 15 + (i > 5 ? 7 : 0), 262 - (i > 5 ? 0 : 9), 1); }
    if (n === 21) D.drawCrowd(f, s, A.mem, 'near', 16, (i) => ({ x: Math.round((i % 2 ? 300 : 24) + h2(i, 1141) * 130), y: Math.round(238 + h2(i, 1142) * 20), scale: i % 5 === 0 ? 0.9 : 1.2, pose: 'sit', who: ['wife', 'son2', 'daughter', 'jabal', 'joanna', 'daughter2'][i % 6], ...{ dir: i % 2 ? -1 : 1 }, hand: Math.sin(t + i) > 0.3 ? [4, -14] : null }), {});
    D.drawCast(f, s, A.mem, cast, { jesus: 60, peter: 60, andrew: 40, philip: 20, john: 280, lad: 120 }, { fade: 0.8, walk: () => ({ pace: 42, max: 5 }) });
    A.jx = J;
  }
  function basket(P, x, y) { P.ellipse(x, y - 5, 7, 5, (a, b) => pick([0xe8b878, 0xb88050, 0x80553c, 0x583c34], (a - x) / 7 + 1.2 + ((a + b * 2) % 4 === 0 ? 0.8 : 0), a, b)); for (let i = 0; i < 4; i++) { P.ellipse(x - 4 + i * 2.8, y - 9 - (i % 2), 2.6, 1.8, 0xc88448); P.put(x - 5 + i * 2.8, y - 10 - (i % 2), 0xf8d090); } }

  // ---------------------------------------------------------------- the sea
  // A swell: one long ridge of water, lit along its crest, running off both sides. h: how high it stands.
  function paintSwell(k, w, h, seed, cols, foam) {
    const L = k.layer(w, h + 70), crest = (x) => 14 + h * 0.5 - Math.sin((x / w) * Math.PI * 4 + seed) * h * 0.42 - Math.sin((x / w) * Math.PI * 10 + seed * 2) * h * 0.1;
    for (let x = 0; x < w; x++) { const c = crest(x), slope = crest(x + 4) - crest(x - 4); for (let y = Math.round(c); y < L.h; y++) { const d = y - c, streak = vnoise((x + d * 1.6) / 26, d / 5, seed) - 0.5; L.put(x, y, d < 1 ? foam : pick(cols, 0.5 + d / (h * 0.55) + slope * 0.09 + streak * 2.2, x, y)); } if (slope < 1 && h2(x, seed) < 0.5) for (let j = 0; j < 3 + h2(x, seed + 1) * h * 0.16; j++) if (h2(x + j, seed + 2) < 0.6) L.put(x - j * 0.6, c + j, foam); }
    return { L, w, h, crest };
  }
  function sea(f, s, A, t, v, n) {
    const P = f.at(1), rough = s.track('rough', n >= 32 ? 0 : n === 30 ? 1.25 : 1, n === 32 ? 3 : 1.6), calm = 1 - Math.min(1, rough), dawn = s.track('dawnS', n === 33 ? 1 : 0, 3);
    f.camera(0);
    if (n === 33) D.shine(f, 330, 142, { r: 12, halo: 190 }); else D.moon(f, 330, Math.round(48 + s.track('moonLow', n <= 31 ? 48 : 0, 3)), 1, 13);
    if (calm > 0.4 && n < 33) D.drawStars(f, t, A.stars, calm);
    if (rough > 0.15) { D.drift(f, t, A.storm, 0, 26, { y: -16, reveal: Math.min(1, rough) * 0.9, tint: [0.7, 0.8, 1] }); }
    f.layer(A.shore, 1, { x: -40, y: 104, tint: dawn > 0.5 ? [1.4, 1.1, 1] : null });
    D.drawSea(f, t, 146, n === 33 ? [0xffe8b0, 0xe0a898, 0x8c7494, 0x4c4c78] : [0xd8ecf0, 0x3c6c88, 0x20486c, 0x102c4c], 0.1 + rough * 0.3);
    const S = A.swells, wave = (i, x) => { const W = S[i], off = D.mod(x + t * [14, 22, 34, 48][i] * Math.max(0.25, rough), W.w); return W.crest(off); };
    const swell = (i, base) => { const W = S[i], off = Math.round(D.mod(t * [14, 22, 34, 48][i] * Math.max(0.25, rough), W.w)), y = Math.round(base + (1 - Math.min(1, rough)) * (W.h + 40) + Math.sin(t * 1.1 + i) * 3 * rough); if (rough < 0.04) return; f.layer(W.L, 1, { x: -off, y }); f.layer(W.L, 1, { x: W.w - off, y }); };
    const cast = {}, two = { scale: 1.5 };
    swell(0, 134);
    // Jesus, coming down the road the moon makes on the water
    const jx = n === 24 ? null : n === 25 ? lerp(420, 338, clamp(v / 7, 0, 1)) : n <= 27 ? 330 : n <= 30 ? 312 : n === 31 ? 300 : null, row = n === 25 ? lerp(166, 186, clamp(v / 7, 0, 1)) : n <= 27 ? 190 : 206;
    swell(1, 152);
    const boat = [n >= 32 ? 200 : 146, Math.round((n >= 32 ? 214 : 206) + Math.sin(t * 1.3) * 5 * rough)], B = A.boat, tilt = Math.round(Math.sin(t * 1.3 + 0.8) * 2 * rough);
    f.layer(B.back, 1, { x: boat[0] - 48, y: boat[1] - B.deck });
    const crew = [['andrew', -34], ['james', -20], ['john', 6], ['philip', 22], ['thomas', -8]], fear = n === 26 || n === 24;
    crew.forEach(([w, d], i) => { const praise = n === 33; D.person(D.scaled(P, boat[0] + d, boat[1] + 7, 1.25), boat[0] + d, boat[1] + 7 + (praise ? 4 : 0), { who: w, dir: n === 24 ? -1 : n >= 32 ? (d < 0 ? 1 : -1) : 1, pose: n === 24 ? 'sit' : praise ? 'kneel' : 'stand', look: praise ? 'down' : 'ahead', hand: n === 24 ? [7 - Math.round(Math.sin(t * 2.4) * 3), -11] : n === 26 && i % 2 ? [3, -21] : n === 26 ? [7, -19] : null, blink: (t + i) % 4.4 < 0.12 }); });
    if (n >= 32) { D.person(D.scaled(P, boat[0] - 6 + 40, boat[1] + 7, 1.25), boat[0] + 34, boat[1] + 7, { who: 'jesus', dir: -1, hand: n === 33 ? [7, -13] : null }); D.person(D.scaled(P, boat[0] - 48 + 34, boat[1] + 9, 1.25), boat[0] - 14, boat[1] + 9, { who: 'peter', dir: 1, pose: n === 33 ? 'kneel' : 'stand' }); f.light(boat[0] + 34, boat[1] - 20, 110, 0.95, 1); }
    else if (n < 28 || (n === 28)) D.person(D.scaled(P, boat[0] + 38, boat[1] + 5, 1.25), boat[0] + 38, boat[1] + 5, { who: 'peter', dir: 1, hand: n === 28 && v > 0.6 ? [8, -18] : n === 26 ? [4, -19] : null });
    if (n === 24) for (let i = -1; i < 2; i++) P.line(boat[0] + i * 26, boat[1] - 2, boat[0] + i * 26 - 12 + Math.sin(t * 2.4) * 9, boat[1] + 22, 0xa87c58, 2);
    f.layer(B.front, 1, { x: boat[0] - 48, y: boat[1] - B.deck + tilt * 0 });
    if (n >= 25 && n < 33) for (let q = 0; q < 90; q++) { const y = 148 + h2(q, 1196) * 62, w = 5 + (y - 148) * 0.42, x = 330 + (h2(q, 1197) - 0.5) * 2 * w; if (Math.sin(t * (2 + h2(q, 1198) * 3) + q) > 0.1) { P.glow(x, y, [0.86, 0.94, 1], 0.95); P.glow(x + 1, y, [0.86, 0.94, 1], 0.9); P.glow(x + 2, y, [0.7, 0.84, 1], 0.8); } }
    f.light(boat[0], boat[1] - 14, 70, n >= 32 ? 0.4 : 0.42, 1);
    if (jx !== null) {
      const y = Math.round(row + Math.sin(t * 1.2) * 2 * rough);
      for (let q = 0; q < 26; q++) { const a = q / 26 * 6.28; P.glow(jx + Math.cos(a) * 15, y + 1 + Math.sin(a) * 3, [0.8, 0.95, 1], 0.7); }
      D.person(D.scaled(P, Math.round(jx), y, n === 25 ? 1 : 1.5), Math.round(jx), y, { who: 'jesus', dir: -1, pose: n === 25 ? 'walk' : 'stand', frame: t * 3, hand: n === 27 && v > 0.6 ? [8, -17] : n === 29 ? [8, -15] : n === 31 ? [9, -9] : n === 30 && v > 5 ? [8, -14] : null, wind: Math.sin(t * 2) });
      f.light(jx, y - 20, n === 25 ? 90 : 130, 1.15, 1); A.walk = [jx, y];
      if (n >= 29) {
        const px = n === 29 ? lerp(196, 262, clamp((v - 1) / 4, 0, 1)) : n === 30 ? 266 : 276, sink = n === 29 ? 0 : n === 30 ? clamp((v - 1.6) / 3, 0, 1) * 24 : lerp(24, 0, clamp((v - 1.6) / 2.6, 0, 1)), py = y + 2, F = clipAt(P, py);
        D.person(D.scaled(F, Math.round(px), Math.round(py + sink), 1.5), Math.round(px), Math.round(py + sink), { who: 'peter', dir: 1, pose: n === 29 && v > 1 && v < 5 ? 'walk' : 'stand', frame: t * 3, look: n === 30 && v < 2 ? 'up' : 'ahead', hand: n === 30 && v > 1.6 ? [7, -22] : n === 31 ? [8, -20] : [5, -14], wind: 1 });
        if (sink > 2) for (let q = 0; q < 22; q++) { const a = q / 22 * 6.28; P.glow(px + Math.cos(a) * (13 + Math.sin(t * 4) * 2), py + Math.sin(a) * 3, [0.86, 0.95, 1], 0.8); }
        f.light(px, py - 14, 50, 0.6, 1);
      }
    } else A.walk = null;
    swell(2, 206); swell(3, 224);
    A.rough = rough;
  }
  function clipAt(P, row) { const keep = (y) => y <= row; const F = { as: (q) => clipAt(P.as(q), row), put: (x, y, c) => { if (keep(y)) P.put(x, y, c); }, glow: (x, y, c, k) => { if (keep(y)) P.glow(x, y, c, k); }, rect: (x, y, w, h, c) => { for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) F.put(x + a, y + b, typeof c === 'function' ? c(x + a, y + b) : c); },
    line: (a, b, c, d, col) => { const m = Math.max(1, Math.ceil(Math.hypot(c - a, d - b))); for (let i = 0; i <= m; i++) F.put(Math.round(a + (c - a) * i / m), Math.round(b + (d - b) * i / m), col); }, ellipse: (cx, cy, rx, ry, c) => { for (let a = -Math.ceil(rx); a <= rx; a++) for (let b = -Math.ceil(ry); b <= ry; b++) if ((a / rx) ** 2 + (b / ry) ** 2 <= 1) F.put(cx + a, cy + b, typeof c === 'function' ? c(cx + a, cy + b) : c); }, shadow: () => {} }; return F; }

  // ---------------------------------------------------------------- Gennesaret
  function paintPalms(k) {
    const far = k.layer(560, 110), land = k.layer(560, 100);
    D.paintRange(far, { ridge: (x) => D.ridge(1151, 64, 36, 90, 0.5)(x) - 34 * Math.exp(-(((x - 330) / 80) ** 2)), cols: [0xd8e4d8, 0xa4c4c4, 0x7ca4b0, 0x608a9c], foot: 0xecf0d4, grain: 22, seed: 1151 });
    D.paintLand(land, { top: 170, line: (x) => 186 + Math.sin(x / 60) * 3 + 14 * clamp((x - 40 - 300) / 160, 0, 1), bottom: 270, seed: 1152, cols: (x, y) => (vnoise(x / 24, y / 5, 1153) > 0.62 ? [0xf8f0b0, 0xdcd880, 0xb0b85c, 0x7c9448] : [0xa0c06c, 0x709c50, 0x4c7c44, 0x34603c]), marks: [['grass', 14, [0xe8f0a0, 0x7ca450, 0x2f5a38]]], over: (x, y) => D.trail(x, y, 232 + Math.sin(x / 60) * 5, 9, [0xfcecc0, 0xe0c494], 1154) });
    return { far, land, palms: [[1.55, 1155], [1.9, 1156], [1.3, 1157], [2.1, 1158]].map(([z, q]) => D.paintPlant(k, 'date', q, z)) };
  }
  function palms(f, s, A, t, v, n) {
    const G = A.palms, P = f.at(1), cast = {}, two = { scale: 1.5 }, J = n === 34 ? (v < 0.3 ? 420 : 300) : 250;
    f.camera(0);
    D.shine(f, 96, 74, { r: 11, halo: 160 });
    f.layer(G.far, 1, { x: -40, y: 84 });
    D.drawSea(f, t, 154, [0xf8fff4, 0x78d0c8, 0x3cacb8, 0x207c98], 0.1);
    f.layer(A.small.back, 1, { x: 396, y: 186 - A.small.deck }); f.layer(A.small.front, 1, { x: 396, y: 186 - A.small.deck });
    f.layer(G.land, 1, { x: -40, y: 170 });
    [[0, 36, 206], [2, 92, 198], [1, 372, 212], [3, 456, 226]].forEach(([i, x, y]) => D.place(f, G.palms[i], x + Math.round(Math.sin(t * 0.7 + i) * 1), y));
    cast.pjesus = { ...two, person: 'jesus', x: J, y: 238, dir: -1, look: n === 36 ? 'down' : 'ahead', hand: n === 36 && v > 1 ? [6, -13] : null };
    [['peter', 34], ['john', 58], ['andrew', 80]].forEach(([w, d], i) => { cast[`p${w}`] = { ...two, person: w, x: J + d, y: 234 + i * 5, dir: -1 }; });
    if (n === 35) [['jabal', 170, 1], ['japheth', 130, -1]].forEach(([w, x, d], i) => { cast[`run${i}`] = { ...two, person: w, x: v < 0.3 ? 200 : i ? 20 : 60, y: 230 + i * 10, dir: -1, hand: [7, -18] }; });
    if (n === 36) [[218, 'milcah'], [192, 'cainan'], [166, 'jochebed'], [138, 'son2'], [110, 'noah'], [80, 'wife']].forEach(([x, w], i) => { const at = v > 0.8 + i * 1.1, up = v > 2 + i * 1.1; D.person(D.scaled(P, up ? x - 8 : x, 246 - (i % 2) * 5, 1.5), up ? x - 8 : x, 246 - (i % 2) * 5, { who: w, dir: up && i % 2 ? -1 : 1, pose: up ? 'stand' : 'kneel', look: up ? 'up' : 'down', hand: up ? [6, -19] : i === 0 || at ? [10, -6] : null }); if (up) f.light(x, 222, 34, 0.55, 1); });
    if (n >= 35) D.drawCrowd(f, s, A.mem, 'brought', 18, (i) => { const x = 14 + h2(i, 1161) * 150; return n === 35 && v < 2.6 ? null : { x: Math.round(x), y: Math.round(204 + h2(i, 1162) * 12), dir: 1, pose: i % 4 === 0 ? 'sit' : 'stand', hand: i % 5 === 0 ? [6, -16] : null }; }, { dur: 3 });
    f.light(J, 212, 80, 0.6, 1);
    D.drawCast(f, s, A.mem, cast, { pjesus: 420, ppeter: 440, pjohn: 456, pandrew: 470, run0: 200, run1: 200 }, { fade: 0.7, walk: () => ({ pace: 42, max: 5 }) });
  }

  D.scene({
    id: 'loaves',
    textArea: 'top',
    verses: {
      '14:1': 'Herod’s hall by night: a row of flames, and the same flames upside down in the black floor. Servants bring him news of Jesus.',
      '14:2': 'He leans forward on his couch and says a dead man’s name.',
      '14:3': 'The lamps sink. Low in the wall is a barred cell, and John is in it.',
      '14:4': 'John lifts his hand through the dark toward the couch: it is not lawful.',
      '14:5': 'People gather below the dais, watching the king. He does not dare.',
      '14:6': 'Herod’s birthday. The daughter of Herodias dances in the one pool of light, her veil going round her.',
      '14:7': 'Herod gets to his feet and swears with his hand up: whatever she asks.',
      '14:8': 'She goes to her mother, and comes back, and asks.',
      '14:9': 'The king looks at the floor. Every guest looks at the king. He makes a sign, and a guard goes.',
      '14:10': 'All the lamps are low. The guard goes to the bars, and the light in the cell goes out.',
      '14:11': 'She carries a covered dish across the hall to her mother.',
      '14:12': 'Grey dawn on a ridge. His disciples carry him, wrapped, to be buried.',
      '14:13': 'A boat crosses to a green lonely shore; over the hill the people are already coming.',
      '14:14': 'He goes among the sick, and one after another they get up.',
      '14:15': 'The sun goes low. The disciples come and point to how many there are, and how late it is.',
      '14:16': 'He turns to them: give ye them to eat.',
      '14:17': 'Five loaves, and a boy with two fishes.',
      '14:18': 'He holds out his hands for them.',
      '14:19': 'Five thousand sit down on the grass, in companies up the whole hillside. He looks up to heaven, and breaks the bread, and it goes out.',
      '14:20': 'They have all eaten. Baskets are filled, one after another, until there are twelve.',
      '14:21': 'Close by sit the women, and the children, with bread in their hands.',
      '14:22': 'Sunset. He sends the disciples down to the boat, and it pulls away.',
      '14:23': 'Night. He is alone on a mountaintop, on his knees; far below is one small light on the water.',
      '14:24': 'The boat among black swells, the wind against it, and the men bent at the oars.',
      '14:25': 'Along the track of the moon, someone comes walking on the sea.',
      '14:26': 'They cry out and cover their faces.',
      '14:27': 'He lifts his hand to them: it is I.',
      '14:28': 'Peter leans out over the side.',
      '14:29': 'Come. Peter steps down, and walks on the water toward him.',
      '14:30': 'The wind gets up. Peter looks at it, and he is going down, his hand in the air.',
      '14:31': 'Jesus stretches out his hand, and catches him, and he comes up.',
      '14:32': 'They are in the boat, and the wind has stopped. The whole sky lies in the water.',
      '14:33': 'Sunrise. They kneel in the boat round him.',
      '14:34': 'Morning at Gennesaret, under tall palms by green water.',
      '14:35': 'Men run off both ways along the shore with the news, and the sick are brought.',
      '14:36': 'One after another they reach for the hem of his robe, and get up whole.',
    },
    setup(k) {
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 1171, [0xffffff, 0xfcf4e8, 0xe4dcdc, 0xc0c8d4], 0.42);
      const storm = k.layer(960, 90); D.paintCloud(storm, 'bars', 1172, [0x5c7090, 0x3c4c68, 0x28364e, 0x1a2438], 0.85);
      const shore = k.layer(560, 60); D.paintRange(shore, { ridge: D.ridge(1173, 30, 18, 90, 0.4), cols: [0x34506c, 0x243c58, 0x1a2e48, 0x142438], grain: 24, seed: 1173 });
      const W = [[0x4c8098, 0x2c5c7c, 0x1c4464, 0x12304c], [0x3c7490, 0x245474, 0x163c5a, 0x0e2842], [0x2c607c, 0x1a4460, 0x10304a, 0x0a2036], [0x1c4860, 0x123448, 0x0b2438, 0x071828]];
      return { mem: {}, hall: paintHall(k), ridge: paintRidge(k), hill: paintHill(k), palms: paintPalms(k), cloud, storm, shore, stars: D.makeStars(190, 520, 150),
        swells: [[480, 16], [520, 28], [600, 44], [720, 58]].map(([w, h], i) => paintSwell(k, w, h, 1181 + i, W[i], [0x8cb4c4, 0xb4d4dc, 0xc8e4ec, 0x9cc4d4][i])),
        boat: D.paintBoat(k, 96, false), small: D.paintBoat(k, 44, true), tiny: D.paintBoat(k, 28, false), tree: D.paintPlant(k, 'oak', 1174, 0.55), tree2: D.paintPlant(k, 'cypress', 1175, 0.6) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { hall: 200, ridge: 180, hill: 138, sea: 146, palms: 154 }[where], 2);
      f.haze = 0.09; f.wash = 0.5; A.walk = null;
      ({ hall, ridge, hill, sea, palms })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, n = A.n;
      if (A.where === 'hill' && n === 19) D.shaft(f, t, 190, 244, s.track('blessing', v < 6 ? 1 : 0.4, 2), { spread: 44, lean: -70, color: 0xfff4c0 });
      if (A.where === 'ridge' && n === 23 && A.pray) D.shaft(f, t, A.pray[0], A.pray[1], 0.6, { spread: 24, lean: 40, color: 0xc8d8ff });
      if (A.where === 'sea') {
        if (A.rough > 0.3) for (let i = 0; i < 90; i++) { const x = D.mod(h2(i, 1191) * 540 - t * (170 + h2(i, 1192) * 90), 540) - 20, y = 70 + h2(i, 1193) * 190 + Math.sin(t * 3 + i) * 4; for (let j = 0; j < 6; j++) f.blend(x + j, y - j * 0.12, 0xc8e4f0, 0.2 * Math.min(1, A.rough)); }
        if (A.walk) for (let i = 0; i < 20; i++) { const u = D.mod(h2(i, 1194) + t * 0.22, 1), a = i * 2.4; f.add(A.walk[0] + Math.cos(a) * (4 + u * 18), A.walk[1] - 6 - u * 40, 0.5 * (1 - u), 0.55 * (1 - u), 0.6 * (1 - u)); }
      }
    },
  });
})(globalThis.Diorama);
