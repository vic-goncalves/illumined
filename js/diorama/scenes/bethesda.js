// John 5. A viaduct of tall arches at sunrise with one man on it carrying his bed. The green pool, seen across its own water. A long
// aisle of pillars with the sun lying between them. A black hillside of graves, whose doors light one by one. John inside the flame of
// one great lamp. A scroll as long as the room, and nobody looking up from it. Its own: the graves, and the lamp.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const GRAVE = new Set([21, 24, 25, 26, 27, 28, 29]);
  const placeOf = (n) => (n === 1 || (n >= 10 && n <= 13) ? 'arches' : n <= 9 || n === 36 ? 'pool' : GRAVE.has(n) ? 'graves' : n >= 33 && n <= 35 ? 'lamp' : n >= 39 ? 'scroll' : 'aisle');

  D.PEOPLE.bethMan = { ...D.PEOPLE.cainan, cloth: [0xf0d49c, 0xc09c68, 0x7c6050] };
  D.PEOPLE.bethRuler = { ...D.PEOPLE.haran, cloth: [0x9088c4, 0x585490, 0x343460] };
  D.PEOPLE.bethScribe = { ...D.PEOPLE.bethuel, cloth: [0xc87c70, 0x8c4850, 0x54303c] };
  D.PEOPLE.bethAngel = { ...D.PEOPLE.angel, cloth: [0xffffff, 0xf4fce8, 0xb8e4d4] };
  const WHITE = [0xffffff, 0xd4ccd8];

  const SKIES = {
    rise: { cols: [0x34508c, 0x8478a4, 0xe89c94, 0xffc888, 0xffe8a4], amb: [0.84, 0.74, 0.78] },
    coral: { cols: [0x4c80b4, 0x94a8bc, 0xe8bca4, 0xffd89c, 0xfff0bc], amb: [0.96, 0.88, 0.82] },
    pool: { cols: [0x4ca4b4, 0x84c8c4, 0xbce4d0, 0xe4f4d8, 0xfcfce4], amb: [0.78, 0.86, 0.8] },
    aisle: { cols: [0x4c98c8, 0x80bcd8, 0xb8dce0, 0xe4f0dc, 0xfcf8dc], amb: [0.76, 0.7, 0.72] },
    ember: { cols: [0x5c4078, 0xac5c78, 0xf08c64, 0xffbc64, 0xffe08c], amb: [0.72, 0.54, 0.56] },
    cold: { cols: [0x1c2c50, 0x34486c, 0x546888, 0x7c8ca0, 0xa4acb4], amb: [0.42, 0.46, 0.62] },
    grave: { cols: [0x080818, 0x100f2c, 0x1e1a44, 0x34285c, 0x503c70], amb: [0.42, 0.38, 0.62] },
    woke: { cols: [0x281c4c, 0x603868, 0xb86870, 0xf8b078, 0xffe4a8], amb: [0.72, 0.6, 0.74] },
    black: { cols: [0x080408, 0x0c060a, 0x10080c, 0x140a0e, 0x180c10], amb: [0.26, 0.2, 0.24] },
    room: { cols: [0x64a8c0, 0x94c8cc, 0xc4e4d0, 0xf0f4d4, 0xfffce0], amb: [0.62, 0.52, 0.56] },
  };
  const skyOf = (n) => ({ arches: n === 1 ? 'rise' : 'coral', pool: 'pool', graves: n >= 28 ? 'woke' : 'grave', lamp: 'black', scroll: 'room', aisle: n >= 37 ? 'cold' : n >= 30 ? 'ember' : 'aisle' })[placeOf(n)];

  // ---------------------------------------------------------------- the viaduct
  const DECK = 176;
  function paintArches(k) {
    const L = k.layer(620, 270), far = k.layer(600, 110), city = k.layer(600, 160), ST = [0xfff0d0, 0xf4cca4, 0xd09c88, 0x9c7480, 0x685470, 0x443c5c];
    D.paintRange(far, { ridge: D.ridge(601, 50, 26, 100, 0.45), cols: [0xf4c8b0, 0xc89ca8, 0x9c7c9c, 0x785f8c], grain: 24, seed: 611, foot: 0xfcdcb4 });
    D.paintRange(city, { ridge: (x) => 58 - 24 * Math.exp(-(((x - 420) / 130) ** 2)) + Math.sin(x / 31) * 2, cols: [0xe4b49c, 0xb48494, 0x886888, 0x645478], grain: 30, seed: 612 });
    D.paintVillage(city, { x0: 330, x1: 520, base: (x) => 46 + Math.abs(x - 424) * 0.09, cols: [0xffecc8, 0xe4b498, 0xac8090, 0x74607c], rows: 4, seed: 613, lit: 0.05 });
    for (let x = 0; x < 620; x++) {
      const sx = x - 60, u = D.mod(sx + 20, 124) - 62, au = Math.abs(u);
      for (let y = DECK - 16; y < 270; y++) {
        const open = y > DECK + 18 && au < 44 && (y > DECK + 62 || Math.hypot(u / 44, (y - DECK - 62) / 44) < 1); if (open) continue;
        const d = y < DECK + 62 ? Math.hypot(u / 44, (y - DECK - 62) / 44) : au / 44, ring = y > DECK + 8 && d < 1.18 && y < DECK + 62;
        const c = Math.floor((y - DECK) / 12), xx = x + (((c % 2) + 2) % 2) * 15;
        let tone = 1.6 + (y - DECK) / 90 + (h2(Math.floor(xx / 30), c + 614) - 0.5) * 1 + (((y - DECK) % 12 === 0) || xx % 30 < 1 ? 0.7 : 0) + (vnoise(x / 6, y / 4, 615) - 0.5) * 0.7;
        if (ring) tone = 0.7 + (Math.floor((Math.atan2(y - DECK - 62, u) + 3.2) * 6) % 2) * 0.6; else if (u > 44 && u < 52) tone += 1; if (y < DECK - 12) tone = 0.2; else if (y < DECK - 8) tone += 1.2; if (y >= DECK && y < DECK + 5) tone = y < DECK + 3 ? 0.3 : 2.6;
        L.put(x, y, pick(ST, tone, x, y));
      }
    }
    return { L, far, city, tree: D.paintPlant(k, 'cypress', 616, 1.7, [0xb8a870, 0x7c7c60, 0x54605c, 0x384854]) };
  }
  const load = (Q, x, y) => { for (let i = -13; i <= 13; i++) for (let j = 0; j < 6; j++) Q.put(x + i, y + j - 4, Math.abs(i) > 11 ? 0x8c5c48 : j === 0 ? 0xfcecc8 : (i + 40) % 7 < 2 ? 0xc86450 : j > 3 ? 0xa48878 : 0xe4c8a4); };
  function arches(f, s, A, t, v, n) {
    const G = A.arches, cast = {}, two = { scale: 2 };
    f.camera(s.track('arCam', n === 1 ? 0 : 40, 4));
    D.shine(f, 330, n === 1 ? 128 : 96, { r: n === 1 ? 24 : 15, halo: 220, cols: [0xfffce0, 0xffd88c] });
    D.flock(f.at(1), t, 9, 74, 0x7c5c80);
    f.layer(G.far, 0.1, { x: -40, y: 100 }); f.layer(G.city, 0.25, { x: -110, y: 124 });
    D.place(f, G.tree, 168, 292); D.place(f, G.tree, 206, 306); D.place(f, G.tree, 430, 300);
    f.layer(G.L, 1, { x: -60 });
    const row = DECK - 2;
    if (n === 1) { ['jesus', 'peter', 'ruth', 'enos', 'joanna', 'nahor'].forEach((w, i) => { const x = [150, 116, 262, 292, 326, 40][i]; cast[`up${i}`] = { ...two, person: w, x: v < 0.3 ? x - 70 : x + 40, y: row, dir: 1, hold: i === 3 ? 'staff' : undefined }; }); }
    else {
      const X = n === 10 && v < 0.3 ? 70 : 226;
      cast.bman = { ...two, person: 'bethMan', x: X, y: row, dir: 1, held: load, hand: [0, -27], look: n === 13 ? (v < 2.5 ? 'ahead' : 'down') : 'ahead', smile: n === 11 };
      if (n === 13) cast.bman.dir = Math.floor(v * 0.8) % 2 ? -1 : 1;
      [[288, 'bethRuler'], [322, 'bethScribe'], [356, 'bethRuler']].forEach(([x, w], i) => { cast[`br${i}`] = { ...two, person: w, turban: WHITE, x, y: row, dir: -1, hand: n === 10 && i === 0 && v > 2.6 ? [9, -20] : n === 12 && i < 2 && v > 0.6 + i ? [8, -16] : null }; });
      if (n === 13) for (let i = 0; i < 8; i++) { const x = 410 + i * 13 + v * 3; D.person(D.scaled(f.at(1), x, row, 1), Math.round(x), row, { who: i === 3 ? 'jesus' : ['ruth', 'enos', 'nahor', 'jared'][i % 4], figure: 'crowd', dir: 1, pose: 'walk', frame: t * 4 + i }); }
      f.light(X, 146, 60, 0.45, 1);
    }
    D.drawCast(f, s, A.mem, cast, { bman: 70, br0: 288, br1: 322, br2: 356, ...Object.fromEntries([80, 46, 192, 222, 256, -30].map((x, i) => [`up${i}`, x])) }, { fade: 0.7, walk: () => ({ pace: 34, max: 5 }) });
  }

  // ---------------------------------------------------------------- the pool with five porches
  const BRIM = 196;
  function paintPool(k) {
    const L = k.layer(560, 210), ST = [0xfff4d0, 0xf0d4a4, 0xc8a88c, 0x907c84, 0x5c5c74, 0x384860, 0x24344c];
    for (let y = 0; y < 210; y++) for (let x = 0; x < 560; x++) {
      const sx = x - 40, u = D.mod(sx + 12, 101) - 50.5, au = Math.abs(u);
      // porch: a dark roof beam, five bays, a back wall in shade; then the ledge where they lie; then steps to the water
      if (y < 58) { L.put(x, y, pick(ST, y > 52 ? (y - 52) / 4 : y > 46 ? 2.6 : 2.2 + (h2(Math.floor((x + (Math.floor(y / 12) % 2) * 17) / 34), Math.floor(y / 12)) - 0.5) + (y % 12 === 0 ? 0.6 : 0) + (46 - y) / 40, x, y)); continue; }
      const arch = y < 98 ? Math.hypot(u / 40, (y - 98) / 36) : au / 40;
      if (arch < 1 && y < 158) { const win = au < 9 && y > 92 && y < 122; if (win && Math.hypot(u / 9, Math.min(0, y - 101) / 9) < 1) continue; const c = Math.floor(y / 13), xx = x + h2(c, 621) * 26; L.put(x, y, pick(ST, 4.3 + (h2(Math.floor(xx / 27), c + 622) - 0.5) * 0.8 + (y % 13 === 0 || xx % 27 < 1 ? 0.6 : 0) - (y > 130 ? (y - 130) / 30 : 0) + (au < 12 && y > 89 && y < 125 ? -1.6 : 0), x, y)); continue; }
      if (y < 158) { const col = au > 43 ? (au - 43) / 7.5 : 0, sideTone = u > 0 ? 1 : -1; L.put(x, y, pick(ST, arch < 1.13 && y < 98 ? 0.5 + (Math.floor((Math.atan2(y - 98, u) + 3.2) * 5) % 2) * 0.5 : col ? 1.1 + (sideTone > 0 ? 0.9 : 0) + Math.cos(au * 1.6) * 0.4 + (y > 150 ? -0.8 : 0) : 1.3 + (h2(Math.floor(x / 22), Math.floor(y / 11)) - 0.5) * 0.8 + (y % 11 === 0 ? 0.5 : 0), x, y)); continue; }
      if (y < 180) { const xx = x + h2(1, 623) * 20; L.put(x, y, pick(ST, y < 160 ? 2.8 : 0.5 + (y - 160) / 22 + (h2(Math.floor((xx + y * 0.8) / 38), 624) - 0.5) * 0.7 + ((xx + Math.floor(y * 0.8)) % 38 < 1 ? 0.7 : 0), x, y)); continue; }
      const i = Math.floor((y - 180) / 6), fr = (y - 180) % 6; L.put(x, y, pick(ST, fr < 2 ? 0.2 + i * 0.5 : 2 + i * 0.6 + (h2(Math.floor((x + i * 13) / 29), i) - 0.5) * 0.5, x, y));
    }
    const vine = k.layer(560, 110), GR = [0xd4e88c, 0x84bc68, 0x3c8c5c, 0x20605c, 0x184454];
    for (let i = 0; i < 620; i++) { const h = Math.floor(h2(i, 625) * 13), cx = h * 45 + h2(h, 626) * 26, x = cx + (h2(i, 627) - 0.5) * 34, y = 46 + h2(i, 628) ** 1.6 * (30 + h2(h, 629) * 34) * (1 - Math.abs(x - cx) / 24); vine.ellipse(x, y, 3.2, 2.4, (px, py) => pick(GR, 1 + (py - 46) / 30 + (py - y) * 0.4 + (h2(i, 630) - 0.5) * 2, px, py)); }
    return { L, vine };
  }
  const SICK = [[34, 172, 'enos', 'lie'], [84, 176, 'naomi', 'sit'], [122, 170, 'jared', 'lie'], [196, 174, 'nahor', 'sit'], [304, 172, 'hagar', 'sit'], [340, 176, 'lamech', 'lie'], [396, 172, 'ruth', 'sit'], [440, 176, 'abel', 'lie']];
  function pool(f, s, A, t, v, n) {
    const G = A.pool, P = f.at(1), two = { scale: 2 }, cast = {}, X = 252;
    f.camera(0); D.shine(f, 240, 90, { r: 6, halo: 150 });
    f.layer(G.L, 1, { x: -40 });
    f.layer(G.vine, 1, { x: -40 + Math.round(Math.sin(t * 0.7)), y: 0 });
    const stirred = s.track('stirred', n === 4 || n === 7 ? 1 : 0.1, 1.6);
    D.drawSea(f, t * (0.5 + stirred * 0.6), BRIM, [0xe8fcd4, 0x6cc0a0, 0x349480, 0x1c6c70], 0.05 + stirred * 0.28);
    f.light(240, 214, 200, 0.22, 1);
    if (n === 36) { f.light(X, 180, 120, clamp(v / 2, 0, 1) * 0.9, 1); }
    const folk = n !== 36 && n !== 2;
    if (folk || n === 2) SICK.forEach(([x, y, who, pose], i) => {
      const go = n === 7 && (i === 4 || i === 6) ? clamp((v - 0.8 - (i === 6 ? 1 : 0)) / 2.4, 0, 1) : 0, show = n === 2 ? clamp(v * 0.5 - i * 0.1, 0, 0.0) : 1;
      if (show <= 0) return;
      const gx = Math.round(lerp(x, i === 4 ? 210 : 340, go)), gy = Math.round(lerp(y, 204, go)), down = n === 7 && go >= 1;
      cast[`sick${i}`] = { ...two, person: who, figure: 'crowd', x: n === 7 && (i === 4 || i === 6) && v > 0.8 ? (i === 4 ? 214 : 346) : x, y: Math.round(s.track(`sickY${i}`, n === 7 && (i === 4 || i === 6) && v > 1 ? 194 : y, 1.6)), dir: x < 240 ? 1 : -1, pose: n === 7 && (i === 4 || i === 6) && v > 0.8 ? 'stand' : pose, look: n === 4 ? 'up' : 'down', hand: pose === 'sit' && (n === 3 || n === 4) ? [6, -12 + (n === 4 ? -5 : 0)] : null };
    });
    if (n >= 3 && n <= 9) {
      const up = n > 8 || (n === 8 && v > 2.6), sitting = n === 8 && v > 1.4 && !up, off = n === 9 && v > 1.2;
      for (let i = -15; i <= 15; i++) for (let j = 0; j < 3; j++) if (!(n === 9 && v > 0.6)) P.put(X + i, 184 + j, j === 0 ? 0xfcecc8 : i % 6 < 2 ? 0xc86450 : 0xc4a48c);
      cast.pman = { ...two, person: 'bethMan', x: off ? 420 : X, y: 184, dir: 1, pose: up ? 'stand' : sitting || n === 7 || n === 6 ? 'sit' : 'lie', look: n === 6 || n === 7 || sitting ? 'up' : 'ahead', hand: n === 7 ? [9, -10] : up && n === 8 ? [6, -20] : null, held: n === 9 && v > 0.6 ? load : undefined };
      if (n === 9 && v > 0.6) cast.pman.hand = [0, -27];
      f.light(X, 170, 60, n === 5 ? 0.9 : 0.5, 1);
    }
    if (n >= 6 && n <= 9) { cast.pjesus = { ...two, person: 'jesus', x: n === 6 && v < 0.3 ? 480 : 296, y: 182, dir: -1, look: up8(n, v), hand: n === 8 ? [8, v < 2.6 ? -13 : -19] : n === 6 && v > 2.6 ? [7, -11] : null }; f.light(296, 150, 50, 0.4, 1); if (n === 7) { delete cast.sick4; } }
    if (n === 6 || n === 8 || n === 9) delete cast.sick4;
    if (n === 4) { // an angel goes down into the pool
      const g = ease((v - 0.4) / 2.6), y = Math.round(lerp(120, 222, g)), Q = f.at(1, { reveal: clamp(v, 0, 1) * 0.95, shadow: false }), w = Math.sin(t * 3) * 3;
      for (const sd of [-1, 1]) for (let q = 0; q < 9; q++) for (let j = 3; j < 34 - q * 3; j += 0.7) { const a = -1.15 + q * 0.21 - w * 0.03; Q.put(240 + sd * Math.cos(a) * j, y - 38 + Math.sin(a) * j + (j / 12) ** 2, j > 30 - q * 3 ? 0x84c4b4 : q % 2 ? 0xd4f4e4 : 0xffffff); }
      const clip = D.shapes({ put: (a, b, c) => { if (b < 212) Q.put(a, b, c); }, glow: () => {} }); clip.as = () => clip; D.person(D.scaled(clip, 240, y, 2), 240, y, { who: 'bethAngel', dir: 1, look: 'down', figure: 'vision' });
      f.light(240, y - 20, 130, 0.9, 1);
      const r = clamp((v - 2.2) / 2.5, 0, 1); for (let q = 0; q < 5; q++) { const rad = (r * 190 - q * 24); if (rad > 4) for (let a = 0; a < 6.28; a += 1.2 / rad) { const x = 240 + Math.cos(a) * rad, yy = 214 + Math.sin(a) * rad * 0.26; if (yy > BRIM + 1 && yy < 269) P.glow(x, yy, [0.94, 1, 0.86], 1.1 * (1 - rad / 210)); } }
    }
    D.drawCast(f, s, A.mem, cast, { pman: X, pjesus: 480, ...Object.fromEntries(SICK.map((q, i) => [`sick${i}`, q[0]])) }, { fade: 0.8, walk: () => ({ pace: 38, max: 3.4 }) });
  }
  const up8 = (n, v) => (n === 8 && v > 2.8 ? 'ahead' : 'down');

  // ---------------------------------------------------------------- the long aisle
  const VX = 240, VY = 122;
  function paintAisle(k) {
    const L = k.layer(480, 270), out = k.layer(480, 190), ST = [0xfff4cc, 0xf4d09c, 0xd09c80, 0x986c74, 0x644c68, 0x423858, 0x2a2844, 0x1c1c34];
    D.paintRange(out, { ridge: (x) => 46 + Math.sin(x / 27) * 5 - (x > 300 ? (x - 300) * 0.05 : 0), cols: [0xd4e0b0, 0xa4bc98, 0x7c9c8c, 0x608484], grain: 26, seed: 631 });
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const dx = x - VX, dy = y - VY, zf = dy > 0 ? 112 / dy : 99, zc = dy < 0 ? 158 / -dy : 99, zw = 236 / Math.abs(dx || 1), z = Math.min(zf, zc, zw);
      if (z > 9) { if (Math.abs(dx) < 27 && dy < 13) L.put(x, y, 0xfff8dc); else L.put(x, y, 0xf4d09c); continue; }
      const wx = dx * z, wz = z * 100;
      if (z === zf) { const bay = D.mod(wz + wx * 0.42 + 8, 46), sun = bay < 26 && wx > -150, tile = D.mod(Math.floor(wx / 34) + Math.floor(wz / 26), 2); L.put(x, y, pick(ST, (sun ? 0.5 : 3.6) + tile * 0.5 + (Math.abs(D.mod(wx, 34)) < z * 0.8 ? 0.5 : 0) + (sun ? 0 : (1 - z / 9) * 0.6), x, y)); continue; }
      if (z === zc) { const beam = D.mod(wz, 46) < 13, across = D.mod(wx + 17, 59) < 9; L.put(x, y, pick([0xc88c68, 0x945c58, 0x64404c, 0x422c40, 0x2a2034, 0x1c182a], (beam ? 2.4 : across ? 3 : 4.4) + (1 - z / 9) * 0.8 - (z > 5 ? 1 : 0), x, y)); continue; }
      if (dx > 0) continue; // the open side
      const c = Math.floor((dy * z + 200) / 22), xx = wz + (c % 2) * 14; L.put(x, y, pick(ST, 3 + (h2(Math.floor(xx / 28), c + 632) - 0.5) * 0.8 + (D.mod(dy * z + 200, 22) < z ? 0.6 : 0) + (1 - z / 9) * 1.3 + (D.mod(wz + 20, 46) < 20 && dy * z > -40 ? -1.1 : 0), x, y));
    }
    for (let i = 13; i >= 0; i--) for (const sd of [-1, 1]) {
      const z = 1.02 + i * 0.46, cx = VX + sd * 172 / z, hw = 17 / z, foot = VY + 112 / z, top = Math.max(0, VY - 158 / z); if (hw < 1) continue;
      for (let y = Math.floor(top); y < foot; y++) { const b = (foot - y) * z, cap = (y - (VY - 158 / z)) * z, w = hw * (b < 9 ? 1.4 : b < 15 ? 1.2 : cap < 14 ? 1.5 : cap < 26 ? 1.24 : 1); for (let d = -w; d <= w; d++) { const u = d / w, tone = 2.5 - u * 1.9 * 1 + (z < 3 && b > 15 && cap > 26 ? Math.cos(u * 14) * 0.4 : 0) + (sd > 0 ? 0.9 : 0) - (i > 6 ? 0.7 : 0) + (cap > 13 && cap < 17 ? 1 : 0); L.put(cx + d, y, pick(ST, tone + (i < 2 ? 0.8 : 0), Math.round(cx + d), y)); } }
    }
    return { L, out };
  }
  function aisle(f, s, A, t, v, n) {
    const G = A.aisle, cast = {}, two = { scale: 2 }, red = n >= 30 && n < 37, cold = n >= 37;
    f.camera(0);
    D.shine(f, 430, 92, { r: 9, halo: 120 });
    D.flock(f.at(0, { sky: true }), t, 9, 70, cold ? 0x2c3858 : 0x5c5c78);
    f.layer(G.out, 1, { x: 0, y: 84 });
    f.layer(G.L, 1, { tint: red ? [1.1, 0.8, 0.7] : cold ? [0.8, 0.9, 1.1] : undefined });
    A.sun = s.track('aisleSun', cold ? 0.1 : red ? 0.8 : 0.6, 2);
    f.light(VX, VY, 110, cold ? 0.25 : 0.6, 1);
    const RU = [['bethRuler', 328, 244], ['bethScribe', 362, 250], ['bethRuler', 392, 238]];
    if (n === 14 || n === 15) {
      cast.ajesus = { ...two, person: 'jesus', x: n === 14 && v < 0.3 ? 250 : n === 15 ? 150 : 206, y: 240, dir: n === 14 ? 1 : -1, hand: n === 14 && v > 1.6 ? [8, -15] : null };
      cast.aman = { ...two, person: 'bethMan', x: n === 14 ? 262 : v < 0.3 ? 262 : 306, y: 242, dir: n === 14 && v > 1 ? -1 : 1, look: n === 14 && v > 3 ? 'down' : 'ahead', hand: n === 15 && v > 2 ? [8, -16] : null };
      if (n === 15) { if (v > 2.6) cast.aman.dir = -1, cast.aman.hand = [9, -18]; RU.forEach(([w, x, y], i) => { cast[`ar${i}`] = { ...two, person: w, turban: WHITE, x: x + 12, y, dir: -1 }; }); }
    } else {
      const close = n === 18 ? 1 : n === 16 ? 0.4 : 0, J = 206;
      cast.ajesus = { ...two, person: 'jesus', x: J, y: 240, dir: 1, look: n === 19 || n === 20 || n === 32 ? 'up' : 'ahead', hand: n === 17 && v > 0.8 ? [8, -20] : n === 19 ? (v > 1.4 ? [7, -21] : [4, -13]) : n === 20 ? [4, -15] : n === 22 ? [9, -14] : n === 23 ? [6, -17] : n === 30 ? [5, -10] : n === 31 ? [4, -14] : n === 32 ? [6, -23] : n === 38 && v > 1 ? [8, -14] : null };
      RU.forEach(([w, x, y], i) => { cast[`ar${i}`] = { ...two, person: w, turban: WHITE, x: x - close * (44 - i * 6) - (n === 17 ? 16 : 0) + (n === 38 ? 26 : 0), y, dir: n === 16 && i === 1 ? -1 : n === 16 && i === 0 ? 1 : n === 38 && v > 1.6 ? 1 : -1, look: n === 37 ? 'up' : n === 23 && v > 1.5 ? 'down' : 'ahead', hand: n === 16 && v > 0.8 + i * 0.6 ? [5, -17] : n === 18 && v > 0.6 + i * 0.4 ? [8, -23] : n === 31 && i === 0 ? [7, -15] : null }; });
      if (n === 23 || n === 22) f.light(J, 200, 110, 0.4 + clamp(v / 2.5, 0, 1) * (n === 23 ? 0.7 : 0.4), 1);
      if (n === 20) f.light(J, 200, 90, clamp(v / 3, 0, 1) * 0.8, 1);
      A.beam = n === 17 || n === 19 || n === 20 || n === 32 ? clamp(v / 2, 0, 1) : 0;
    }
    f.light(cast.ajesus.x, 204, 56, 0.5, 1); f.light(356, 204, 60, cold ? 0.5 : 0.25, 1);
    if (n !== 17 && n !== 19 && n !== 20 && n !== 32) A.beam = 0;
    D.drawCast(f, s, A.mem, cast, { ajesus: 250, aman: 262, ar0: 440, ar1: 474, ar2: 504 }, { fade: 0.8, walk: () => ({ pace: 36, max: 3.4 }) });
  }

  // ---------------------------------------------------------------- the hillside of graves
  const BROW = (x) => 74 - 26 * Math.exp(-(((x - 236) / 150) ** 2)) + Math.sin(x / 19) * 2 + (vnoise(x / 9, 1, 641) - 0.5) * 5;
  const ROWS = [[104, 13, 7, 9], [126, 19, 9, 12], [154, 28, 13, 18], [190, 46, 19, 30], [240, 84, 36, 58]];
  const TOMBS = ROWS.flatMap(([y, step, w, h], r) => Array.from({ length: Math.ceil(480 / step) + 1 }, (_, i) => ({ r, i, x: Math.round(i * step + (r % 2) * step * 0.5 + (h2(i, r + 642) - 0.5) * step * 0.3) - (r === 4 ? 6 : 0), y: y + Math.round((h2(i, r + 643) - 0.5) * (4 + r * 1.5)), w, h, at: h2(i, r + 644) }))).filter((q) => q.x > -10 && q.x < 490 && (q.r > 0 || Math.abs(q.x - 236) < 170));
  const inTomb = (q, dx, dy) => Math.abs(dx) < q.w / 2 && dy >= 0 && dy < q.h && (dy < q.h - q.w / 2 || Math.hypot(dx, dy - (q.h - q.w / 2)) < q.w / 2);
  function paintGraves(k) {
    const L = k.layer(480, 270), RK = [0xe0c8dc, 0xa890b8, 0x74648c, 0x50486e, 0x383456, 0x262440, 0x18182e];
    for (let x = 0; x < 480; x++) for (let y = Math.round(BROW(x)); y < 270; y++) {
      const r = ROWS.findIndex((q) => y <= q[0] + 3), row = r < 0 ? 5 : r, above = row ? ROWS[Math.min(row, 4)][0] : 104, ledge = above + 3 - y;
      const tone = 3.2 + (vnoise(x / (7 + row * 5), y / (3 + row * 2), 645) - 0.5) * 2.2 + (ledge < 2 ? -1 : 0) + (ledge > 0 && ledge < 1 + row ? -0.4 : 0) + (y - BROW(x) < 2 ? -2.2 : 0) + (row === 5 ? 0.6 : 0); L.put(x, y, pick(RK, tone, x, y));
    }
    for (const q of TOMBS) for (let dy = -1; dy < q.h + 3 + q.r; dy++) for (let dx = -Math.ceil(q.w * 0.7) - q.r; dx <= q.w * 0.7 + q.r; dx++) {
      const grow = 1 + (q.r + 2) / q.w * 1.4, inside = inTomb(q, dx, dy); if (inside) L.put(q.x + dx, q.y - dy, pick([0x18182e, 0x101020], dy / q.h, q.x + dx, dy)); else if (dy >= 0 && inTomb({ ...q, w: q.w * grow, h: q.h * (1 + (grow - 1) * 0.5) }, dx, dy)) L.put(q.x + dx, q.y - dy, RK[dx < 0 ? 1 : 2]);
    }
    return L;
  }
  function graves(f, s, A, t, v, n) {
    const P = f.at(1), full = s.track('waking', n === 21 ? 0.05 : n === 24 ? 0.05 : n === 25 ? 0.22 : n === 26 || n === 27 ? 0.3 : n === 28 ? 0.8 : 1.1, n === 28 ? 7 : 4);
    f.camera(0);
    if (n < 28) D.drawStars(f, t, A.stars, 0.8); else D.shine(f, 236, 44, { r: 14, halo: 240, cols: [0xfffcec, 0xffdca0] });
    f.layer(A.graves, 1);
    // a stone rolled back, a light within
    const glow = (q, a) => { for (let dy = 0; dy < q.h; dy++) for (let dx = -Math.floor(q.w / 2); dx <= q.w / 2; dx++) if (inTomb(q, dx, dy) && (a >= 1 || bayer(q.x + dx, q.y - dy) < a)) P.glow(q.x + dx, q.y - dy, [1, 0.88 - dy / q.h * 0.14, 0.56], 0.98); };
    const FIRST = TOMBS.find((q) => q.r === 4 && q.i === 3);
    TOMBS.forEach((q) => { const a = q === FIRST ? (n === 21 ? ease((v - 0.8) / 1.6) : 1) : clamp((full * 1.15 - q.at) * 7, 0, 1); q.a = a; if (a > 0.03) { glow(q, a); if (q.r > 2 || (q.r === 2 && q.i % 3 === 0)) f.light(q.x, q.y - q.h * 0.4, q.w * 2 + 10, a * 0.55, 1); } });
    // those who come out
    TOMBS.forEach((q) => { if (q.r < 2 || q === FIRST) return; const out = clamp((full * 1.15 - q.at - 0.12) * 4, 0, 1); if (out < 0.05 || (q.r === 2 && q.i % 2)) return; const k2 = q.r === 4 ? 2 : 1, dark = n === 29 && h2(q.i, q.r + 647) > 0.7, x = q.x + (n === 29 ? Math.round((dark ? 1 : -0.3) * clamp((v - 0.8) / 4, 0, 1) * q.w * 0.7) : 0), y = q.y + Math.round(out * (q.r === 4 ? 8 : 3)); D.person(D.scaled(f.at(1, { reveal: out }), x, y, k2), x, y, { who: ['ruth', 'enos', 'naomi', 'jared', 'nahor', 'hagar', 'abel', 'lamech'][(q.i + q.r) % 8], figure: 'crowd', cloth: dark ? [0x5c5470, 0x403c58, 0x2a2844] : [0xffffff, 0xf0e4e0, 0xb4a4b8], dir: dark ? 1 : x < 236 ? 1 : -1, look: dark ? 'down' : 'up', hand: !dark && q.i % 3 === 0 ? [6, -19] : null, blink: (t + q.i) % 4 < 0.1 }); });
    const cast = {}, X = FIRST.x, Y = 252;
    const outX = n === 21 ? (v > 2.6 ? X + 26 : X) : n === 24 ? (v < 1 ? X : X + 62) : X + 34;
    cast.gman = { person: 'son', scale: 2, cloth: [0xffffff, 0xf0e8e0, 0xb8acbc], x: outX, y: Y - (n === 21 && v < 2.6 ? 8 : 0), dir: 1, look: n === 21 ? 'ahead' : 'up', hand: n === 24 && v > 2.6 ? [6, -18] : null };
    cast.gman.y = Math.round(s.track('gmanY', cast.gman.y, 1));
    if (n === 21 && v < 1.4) delete cast.gman;
    // the Son of man, on the brow of the hill, small, and all the light from him
    if (n >= 25) { const y = Math.round(BROW(236) + 2); D.person(P, 236, y, { who: 'jesus', dir: n === 27 ? 1 : -1, hand: n === 25 || n === 28 ? [7, -18] : n === 27 && v > 1 ? [8, -13] : null, look: n === 26 ? 'up' : 'ahead', cloth: [0xffffff, 0xfff4dc, 0xd8c4b0], blink: t % 5 < 0.1 }); f.light(236, y - 14, 60 + (n === 26 ? 60 * clamp(v / 2, 0, 1) : 40) + full * 80, 0.9, 1); }
    else if (n === 21) { cast.gjesus = { person: 'jesus', scale: 2, x: 330, y: 254, dir: -1, hand: v > 0.4 ? [9, -17] : null }; f.light(330, 214, 70, 0.8, 1); }
    f.light(outX, 214, 60, 0.7, 1);
    D.drawCast(f, s, A.mem, cast, { gman: X, gjesus: 330 }, { fade: 0.8, walk: () => ({ pace: 26, max: 3 }) });
    A.full = full;
  }

  // ---------------------------------------------------------------- the lamp
  function paintLamp(k) {
    const L = k.layer(480, 100), CL = [0xffd8a0, 0xf0a468, 0xc87048, 0x904840, 0x5c3038, 0x381e2c];
    for (let x = 0; x < 480; x++) for (let y = 0; y < 100; y++) {
      // a wide low clay lamp, its spout drawn out to the left under the flame, a ring to carry it by at the right
      const u = (x - 262) / 110, belly = Math.abs(u) < 1 ? 20 + 48 * Math.sqrt(1 - u * u) : 0, neck = x >= 116 && x < 210 ? 27 + ((x - 116) / 94) ** 1.5 * 34 : 0;
      const top = 12 + (x < 170 ? 0 : Math.sin(clamp((x - 170) / 200, 0, 1) * Math.PI) * -7 + clamp((x - 340) / 32, 0, 1) ** 2 * 12), bot = Math.max(belly, neck), inBody = x >= 116 && y > top && y < bot && (x < 210 || Math.abs(u) < 1);
      const ring = Math.hypot((x - 380) / 1.1, y - 26), inSpout = ring > 10 && ring < 16;
      if (inBody || inSpout) { let tone = 0.6 + (y - top) / 14 + (u + 1) * 0.4 + (vnoise(x / 7, y / 4, 651) - 0.5) * 0.9; if (y - top < 3) tone = 0; if (inBody && x > 200 && Math.abs(y - 36) < 1.2) tone += 1; if (inBody && x > 200 && y > 38 && y < 46 && D.mod(x, 16) < 8 - Math.abs(y - 42)) tone -= 0.9; L.put(x, y, pick(CL, tone, x, y)); }
      if (Math.abs(u) < 0.44 && y >= bot - 2 && y < bot + 7) L.put(x, y, pick(CL, 2.4 + (u + 0.5) * 1.6, x, y));
      if (y > 70) L.put(x, y, pick([0xe8a070, 0xa06050, 0x643c40, 0x382430, 0x201822], 0.6 + (y - 70) / 14 + Math.abs(x - 200) / 110 + (vnoise(x / 24, y / 2.4, 652) - 0.5) * 1.5 + (y < 72 ? -0.7 : 0), x, y));
    }
    return L;
  }
  function lamp(f, s, A, t, v, n) {
    const P = f.at(1), FX = 142, FY = 196, k = s.track('burn', n === 33 ? 0.75 : n === 34 ? 0.85 : v < 4.5 ? 1.12 : 0.5, 2.4), H = 158 * k;
    f.camera(0); D.overcast(f);
    f.layer(A.lamp, 1, { y: 176 });
    P.rect(FX - 3, FY - 8, 7, 9, 0x40242c);
    for (let j = 0; j < H; j++) { const u = j / H, w = 31 * k * Math.sin(Math.min(1, u * 1.15 + 0.012) ** 0.62 * Math.PI) * (1 - u * 0.24) + (1 - u) * 2.4, sw = Math.sin(t * 2.6 - u * 4) * u * u * 9 + Math.sin(t * 6.3 - u * 9) * u * 2.4; for (let d = -w; d <= w; d++) { const e = Math.abs(d) / w, hot = 1 - e * 0.75 - u * 0.34, c = u < 0.05 ? [0.5, 0.56, 0.9] : hot > 0.72 ? [1, 0.98, 0.82] : hot > 0.46 ? [1, 0.88, 0.5] : hot > 0.24 ? [1, 0.68, 0.26] : [0.95, 0.44, 0.16]; if (e > 0.9 && bayer(Math.round(d), j) > 0.6) continue; P.glow(FX + sw + d, FY - 4 - j, c, 1); } }
    // the man himself, in the fire of it
    const Y = Math.round(FY - 26 * k), show = s.track('inflame', 1, 2); D.person(D.scaled(f.at(1, { reveal: show, shadow: false }), FX, Y, 2), FX, Y, { who: 'baptist', figure: 'vision', dir: 1, cloth: [0xc87838, 0x944c2c, 0x5c2c28], hand: n === 33 ? [9, -18] : n === 35 ? [5, -22] : [4, -14], look: n === 35 ? 'up' : 'ahead', wind: Math.sin(t * 2) });
    f.light(404, 222, 110, 0.75 * k, 1); f.light(270, 210, 120, 0.4 * k, 1);
    f.light(FX, FY - 60, 250, 0.95 * k * (0.95 + 0.05 * Math.sin(t * 7)), 1); f.light(FX + 60, 230, 160, 0.5 * k, 1);
    const cast = {};
    [['bethRuler', 372, 252], ['bethScribe', 404, 246], ['bethRuler', 438, 254]].forEach(([w, x, y], i) => { if (n === 33) cast[`lr${i}`] = { person: w, scale: 2, turban: WHITE, x: v < 0.3 ? x + 100 : x, y, dir: -1, hand: i === 0 && v > 2 ? [7, -15] : null }; });
    if (n >= 34) [['ruth', 352], ['enos', 380], ['naomi', 408], ['nahor', 436]].forEach(([w, x], i) => { const j = n === 35 && v < 4.8, away = n === 35 && v > 4.8; cast[`lp${i}`] = { person: w, scale: 2, x: away ? x + 16 : x, y: 252 - (i % 2) * 6 - (j && Math.sin(t * 5 + i * 1.6) > 0.4 ? 2 : 0), dir: away ? 1 : -1, look: away ? 'down' : 'up', smile: j, hand: j ? [6, -21 + Math.round(Math.sin(t * 4 + i) * 2)] : null }; });
    D.drawCast(f, s, A.mem, cast, { lr0: 472, lr1: 504, lr2: 538, lp0: 352, lp1: 380, lp2: 408, lp3: 436 }, { fade: 0.9, walk: () => ({ pace: 40, max: 3 }) });
    A.burn = k; A.flame = [FX, FY - H];
  }

  // ---------------------------------------------------------------- the scroll
  const DOORL = [372, 452];
  function paintScroll(k) {
    const L = k.layer(480, 270), table = k.layer(480, 100), out = k.layer(140, 110), WL = [0xf0b488, 0xb87c64, 0x80545a, 0x583c4c, 0x3c2c40, 0x282034, 0x1a1828];
    D.paintLand(out, { top: 0, line: (x) => 56 + Math.sin(x / 17) * 3, bottom: 110, seed: 661, cols: [0xf4f0a8, 0xc4d878, 0x8cb45c, 0x5c8c50], marks: [['grass', 12, [0xfcf8c0, 0xa4c860, 0x5c8c50]], ['grass', 4, [0xf8a898, 0xd46468, 0x9c4458]]] });
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const mid = (DOORL[0] + DOORL[1]) / 2, hw = 40, a = y < 96 ? Math.hypot((x - mid) / hw, (y - 96) / 40) : Math.abs(x - mid) / hw; if (a < 1 && y < 210) continue;
      if (a < 1.14 && y < 212) { L.put(x, y, pick(WL, 0.4 + (Math.floor(y / 12) % 2) * 0.5, x, y)); continue; }
      // shelves of rolled books, floor to roof
      const shelf = x < 344 && y > 20 && y < 206, sy = D.mod(y - 20, 34), bay = D.mod(x, 86);
      if (shelf && bay > 5 && sy > 3) { const cx = D.mod(bay - 5, 11.5), row = sy > 17 ? 1 : 0, cy = (sy - 3) - row * 15, id = Math.floor((bay - 5) / 11.5) + Math.floor(x / 86) * 8 + Math.floor((y - 20) / 34) * 40 + row * 300, d = Math.hypot(cx - 5.7, cy - 8.5), there = h2(id, 662) > 0.24; if (there && d < 5.4) { L.put(x, y, d < 1.4 ? 0x3c2c40 : pick([0xe8cca4, 0xb89478, 0x84645c, 0x5c4450], 0.8 + d * 0.22 + (cx + cy > 15 ? 0.9 : 0) + h2(id, 663) * 0.8 + (Math.abs(d - 3.2) < 0.5 ? 0.6 : 0), x, y)); continue; } L.put(x, y, pick(WL, 5.2 + (sy < 8 ? 0.6 : 0), x, y)); continue; }
      if (shelf) { L.put(x, y, pick(WL, 2.6 + (sy === 0 || bay === 0 ? -0.8 : 0.5) + (vnoise(x / 14, y / 2, 664) - 0.5), x, y)); continue; }
      L.put(x, y, y > 206 ? pick(WL, 2.6 + (y - 206) / 50 + (vnoise(x / 40, y / 3, 665) - 0.5) + (Math.abs(D.mod((x - 240) / (0.6 + (y - 206) / 90), 40)) < 1.2 ? 0.8 : 0), x, y) : pick(WL, 3.6 + (vnoise(x / 30, y / 20, 666) - 0.5) * 1.2, x, y));
    }
    const PG = [0xfff8dc, 0xf4e0b0, 0xd4b48c, 0xa4806c, 0x705058];
    for (let x = 0; x < 348; x++) for (let y = 0; y < 100; y++) {
      if (y < 13) { const line = y > 3 && y < 11 && y % 3 === 1 && D.mod(x, 44) > 5 && h2(x >> 1, y + 667) > 0.32; table.put(x, y, y === 0 ? 0xffffff : line ? 0x8c6458 : D.mod(x, 44) < 1 ? 0xd4b48c : pick(PG, 0.2 + y / 14 + x / 700, x, y)); }
      else if (y < 20) table.put(x, y, pick([0xe8a878, 0xa86c54, 0x6c444a], (y - 13) / 2.4, x, y)); else if (x < 340) table.put(x, y, pick([0x945c50, 0x64404a, 0x422e40, 0x2c2234], 0.8 + (y - 20) / 60 + (vnoise(x / 40, y / 3, 668) - 0.5) * 1.4 + (D.mod(x, 85) < 3 ? 1 : 0), x, y));
    }
    // the end of it hangs down over the edge and runs out across the floor
    for (let i = 0; i < 128; i++) { const u = i / 128, x = 326 + u * 118 - Math.sin(u * 3) * 6, y = 10 + (1 - (1 - Math.min(1, u * 1.7)) ** 2) * 62 + u * 8; for (let j = 0; j < 22; j++) for (let g = 0; g < 2; g++) table.put(x + j * 0.9 + g, y - j * 0.35 + j * u * 0.9 + g * 0.5, j < 1 ? 0xffffff : j % 4 === 2 && h2(i >> 1, j) > 0.4 ? 0x8c6458 : pick(PG, 0.4 + u + j / 16, i, j)); }
    return { L, table, out };
  }
  function scroll(f, s, A, t, v, n) {
    const G = A.scroll, P = f.at(1), two = { scale: 2 }, MID = 412;
    f.camera(0);
    D.shine(f, 432, 84, { r: 7, halo: 80 });
    f.layer(G.out, 1, { x: 342, y: 106 });
    const open = {};
    // outside, in the sun, the one it is about
    open.ojesus = { ...two, person: 'jesus', x: n === 39 && v < 0.3 ? 470 : MID, y: 214, dir: -1, hand: n === 40 ? [9, -15] : n === 41 ? null : n === 43 && v < 2 ? [8, -14] : n === 46 && v > 1.4 ? [4, -15] : null, look: n === 42 ? 'down' : 'ahead' };
    if (n === 43 && v > 1.8) { open.ojesus.x = 398; open.other = { ...two, person: 'pharisee', x: 430, y: 212, dir: -1, hand: [8, -20] }; open.other.person = 'bethScribe'; open.other.turban = [0xf4d070, 0xc89038]; open.other.cloth = [0xf4b870, 0xc87848, 0x7c4440]; }
    const starts = { ojesus: 470, other: 470 };
    D.drawCast(f, s, A.mem, open, starts, { fade: 0.8, walk: () => ({ pace: 34, max: 3 }) });
    f.layer(G.L, 1);
    f.light(MID, 170, 130, 0.5, 1);
    // Moses behind them, as tall as the books
    const m = s.track('accuse', n >= 45 ? 1 : 0, 2.4);
    if (m > 0.02) { const Q = f.at(1, { reveal: m * 0.9, shadow: false }), x = 172, y = 208; D.person(D.scaled(Q, x, y, 2), x, y, { who: 'moses', figure: 'vision', dir: n >= 46 ? 1 : -1, hand: n >= 46 ? [10, -19] : n === 45 && v > 1.4 ? [9, -15] : null, look: 'ahead' }); f.light(x, 170, 100, m * 1, 1); }
    const MEN = [['bethRuler', 44], ['bethScribe', 96], ['bethRuler', 236], ['bethScribe', 292]];
    MEN.forEach(([w, x], i) => { const near = i === 3, up = (n === 41 && i > 1) || (n === 44 && i > 1), bow = up ? 0 : 1, turn = n === 40 && near && v > 0.8 && v < 2.8; const move = Math.round(Math.sin(t * 0.6 + i * 2) * 3); D.person(D.scaled(P, x, 222, 2), x, 222, { who: w, turban: WHITE, dir: n === 44 ? (i % 2 ? -1 : 1) : turn ? 1 : i === 1 ? -1 : n === 43 && v > 2.4 && i > 1 ? 1 : i < 2 ? 1 : -1, look: n === 43 && v > 2.4 && i > 1 ? 'ahead' : n >= 45 && i === 1 && v > 1.6 ? 'up' : bow ? 'down' : 'ahead', hand: n === 44 ? [8, -19 + Math.round(Math.sin(t * 3 + i))] : n === 41 && i === 2 ? [6, -17] : n === 43 && v > 2.8 && i > 1 ? [9, -19] : n === 47 ? [5, -21] : [7 + move * 0.4, -11], blink: (t + i) % 4 < 0.12 }); });
    f.layer(G.table, 1, { y: 194 });
    // two lamps on the board
    for (const x of [140, 268]) { P.rect(x - 5, 191, 11, 4, 0xc87048); P.rect(x - 4, 191, 8, 1, 0xf0b080); D.fire(P, t + x, x + 4, 191, 2, 7, 1); f.light(x, 176, 120, 0.75, 1); }
    if (n === 39) for (let q = 0; q < 3; q++) { const x = 60 + ((t * 14 + q * 90) % 260); f.light(x, 200, 16, 0.4, 1); }
  }

  D.scene({
    id: 'bethesda',
    textArea: 'top',
    verses: {
      '5:1': 'Sunrise on the great viaduct into Jerusalem, and people going up to the feast. Jesus goes with them.',
      '5:2': 'Below the city lies a green pool, with five porches over it.',
      '5:3': 'In the porches the sick are lying: blind, lame, withered, all of them watching the water.',
      '5:4': 'An angel goes down into the pool, and rings of light spread over it.',
      '5:5': 'One man lies on his mat at the edge. He has been ill for thirty-eight years.',
      '5:6': 'Jesus comes along the porch, stops, and looks down at him. Wilt thou be made whole?',
      '5:7': 'He lifts a hand toward the water. While he is still trying, others go down before him.',
      '5:8': 'Rise, take up thy bed, and walk. He sits up; he stands.',
      '5:9': 'He puts his mat on his shoulder and walks away along the pool.',
      '5:10': 'High on the viaduct, against the morning, he meets three men who stop him: it is the sabbath.',
      '5:11': 'He that made me whole told me to, he says, glad, with the mat still on his head.',
      '5:12': 'What man is that? They press in with questions.',
      '5:13': 'He looks back and forth for him. Far along the arches, Jesus is going away in the crowd.',
      '5:14': 'In a long aisle of the temple Jesus finds him. Behold, thou art made whole: sin no more.',
      '5:15': 'The man goes to the rulers and tells them that it was Jesus.',
      '5:16': 'They put their heads together among the pillars.',
      '5:17': 'Jesus lifts his hand into a beam of light. My Father worketh hitherto, and I work.',
      '5:18': 'They close in on him with their fists raised.',
      '5:19': 'He looks up along the light: the Son does what he sees the Father do.',
      '5:20': 'The light grows round him. The Father loveth the Son.',
      '5:21': 'A hillside of graves by night. At his word one door fills with light, and a dead man walks out.',
      '5:22': 'In the aisle he stands with open hand: all judgment is given to the Son.',
      '5:23': 'The honour that is the Father’s shines on him, and the rulers drop their eyes.',
      '5:24': 'The man from the grave walks on out of the shadow, looking up. He has passed from death to life.',
      '5:25': 'The Son of God stands on the brow of the hill and calls; here and there a door is lit.',
      '5:26': 'Life is in him as it is in the Father, and light spreads down the slope from where he stands.',
      '5:27': 'He holds out his hand over all the hill, the Son of man.',
      '5:28': 'Grave after grave opens, row above row, until the whole hill is full of lights.',
      '5:29': 'They come out: some in white, looking up; some dark, turning away.',
      '5:30': 'Red evening in the aisle. He lets his hands fall open: I can of mine own self do nothing.',
      '5:31': 'He lays a hand on his breast. If I bear witness of myself…',
      '5:32': 'He points up. There is another that beareth witness.',
      '5:33': 'One great lamp in the dark, and a man standing in its flame. Ye sent unto John.',
      '5:34': 'The light falls on the faces of plain people, that they might be saved.',
      '5:35': 'He burned and shone, and they danced for a season in his light. Then the flame sinks, and they turn away.',
      '5:36': 'The pool again, and the mat’s place empty. The works themselves bear witness.',
      '5:37': 'The aisle is cold and blue. The rulers look up, and hear nothing and see nothing.',
      '5:38': 'He holds out his hand to them, and they turn their backs.',
      '5:39': 'A room of books. Scribes bend over a scroll that runs from wall to wall; outside the door stands the one it speaks of.',
      '5:40': 'He holds out his hand to them. One turns his head, and turns back.',
      '5:41': 'He drops his hand and waits. He is not asking for honour from men.',
      '5:42': 'He looks at the ground: the love of God is not in them.',
      '5:43': 'Another comes to the door in gold and scarlet, and for him they look up and wave.',
      '5:44': 'They bow and flatter one another across the scroll.',
      '5:45': 'Behind them, out of the books, stands Moses.',
      '5:46': 'He points past them all to the man in the doorway. He wrote of me.',
      '5:47': 'They put up their hands before their faces, and read no further.',
    },
    setup(k) {
      return { mem: {}, arches: paintArches(k), pool: paintPool(k), aisle: paintAisle(k), graves: paintGraves(k), lamp: paintLamp(k), scroll: paintScroll(k), stars: D.makeStars(140, 500, 70) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { arches: 176, pool: 130, aisle: 130, graves: 80, lamp: 200, scroll: 160 }[where], n === 28 ? 6 : 2.2);
      f.haze = 0.09; f.wash = 0.5;
      ({ arches, pool, aisle, graves, lamp, scroll })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, n = A.n;
      if (A.where === 'aisle') {
        const red = n >= 30 && n < 37, c = red ? 0xffa868 : 0xfff0c4;
        if (A.sun > 0.15) for (const [x, k] of [[336, 0.8], [286, 0.5], [262, 0.35]]) D.shaft(f, t, x - 50, 252 - (1 - k) * 60, A.sun * k, { spread: 26 * k + 6, lean: 120, color: c });
        if (A.beam > 0) D.shaft(f, t, 206, 246, A.beam, { spread: 36, lean: -20, color: 0xfff4d4 });
        D.particles(t, 0.2, 6, (i, age, u) => f.add(120 + h2(i, 671) * 260, 110 + h2(i, 672) * 110 + age * 3, 0.4 * Math.sin(u * 3.1), 0.32 * Math.sin(u * 3.1), 0.2 * Math.sin(u * 3.1)));
      }
      if (A.where === 'pool') { if (n === 4) D.shaft(f, t, 240, 224, clamp(v, 0, 1) * 0.8, { spread: 40, lean: 0, color: 0xf0ffe0 }); if (n === 36) D.shaft(f, t, 252, 196, clamp(v / 2, 0, 1) * 0.7, { spread: 44, lean: 40, color: 0xfff4d0 }); }
      if (A.where === 'graves' && A.full > 0.5) D.haze(f, t, 60, 240, 0xffdcb0, 0.1 * A.full, 5);
      if (A.where === 'lamp') { const [x, y] = A.flame; D.particles(t, 0.12, 2.4, (i, age, u) => f.add(x + (h2(i, 673) - 0.5) * 30 + Math.sin(age * 3 + i) * 6, y + 30 - age * 34, 1 - u, 0.6 * (1 - u), 0.2 * (1 - u))); }
      if (A.where === 'scroll') D.shaft(f, t, 380, 256, 0.6, { spread: 40, lean: 70, color: 0xfff4c8 });
    },
  });
})(globalThis.Diorama);
