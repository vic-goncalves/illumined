// Revelation 2-3. Seven letters, seven cities, each one great shape and one colour: a street of columns at sundown with a golden lamp
// in it (Ephesus); a black cell with one shaft of day (Smyrna); a mountain with an altar for a throne (Pergamos); dyed cloths against
// the sun (Thyatira); burial mounds under the moon (Sardis); a door that stands open (Philadelphia); white terraces of warm water, and
// then another door, shut, with someone knocking (Laodicea). Its own: one light in every city, nearly out or burning.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, mixc, smooth } = D, R = (D.REV = D.REV || {});       // D.REV: painters shared by this book, in patmos.js
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const PLACES = [['2:1', 'street'], ['2:8', 'cell'], ['2:12', 'altar'], ['2:18', 'cloths'], ['3:1', 'mounds'], ['3:7', 'gate'], ['3:14', 'pools'], ['3:20', 'door']];
  const LIGHT = [0xffffff, 0xf4e8d4, 0xc4b4ac];
  D.PEOPLE.lettersAntipas = { ...D.PEOPLE.noah, cloth: LIGHT };
  D.PEOPLE.lettersRich = { ...D.PEOPLE.lot, cloth: [0xc470c0, 0x8c3c90, 0x582464] };
  D.PEOPLE.lettersWatch = { ...D.PEOPLE.lot, cloth: [0xa4705c, 0x744848, 0x4c3440] };
  D.PEOPLE.lettersSeer = { ...D.PEOPLE.jochebed, cloth: [0xf0a040, 0xc06c2c, 0x7c4028] };
  const STEEL = [0xe4e8f0, 0x8c98b0], CROWN = [0xffe890, 0xd8983c];

  const SKIES = {
    street: { cols: [0x3c3c74, 0x7c5c88, 0xc88488, 0xf8b87c, 0xffe4a0], amb: [0.94, 0.8, 0.8] },
    streetDark: { cols: [0x1c2048, 0x3c3464, 0x6c4c74, 0xa06c78, 0xd89c80], amb: [0.5, 0.46, 0.66] },
    paradise: { cols: [0x4c5c90, 0x8c88a4, 0xd8c0a8, 0xfce8b0, 0xfffcd4], amb: [1.02, 0.94, 0.8] },
    cell: { cols: [0x6c98c0, 0x9cc0d0, 0xd8dccc, 0xf8ecc8, 0xfff8d8], amb: [0.5, 0.52, 0.7] },
    ember: { cols: [0x200c20, 0x501828, 0x98302c, 0xe06830, 0xfcb050], amb: [0.7, 0.5, 0.52] },
    emberNight: { cols: [0x080818, 0x181028, 0x381c38, 0x682c3c, 0xa04838], amb: [0.42, 0.38, 0.56] },
    cloths: { cols: [0xd8a058, 0xf0bc68, 0xfcd484, 0xffe8a4, 0xfff4c4], amb: [1, 0.88, 0.74] },
    clothsDim: { cols: [0x342848, 0x543858, 0x7c4c60, 0xac6c60, 0xd89868], amb: [0.6, 0.5, 0.62] },
    clothsStar: { cols: [0x101c44, 0x20386c, 0x44608c, 0x8890a4, 0xe4b8a0], amb: [0.6, 0.62, 0.8] },
    moon: { cols: [0x0c1c28, 0x18343c, 0x2c5454, 0x4c7870, 0x80a08c], amb: [0.6, 0.72, 0.74] },
    beyond: { cols: [0x5ca4d0, 0x90c8dc, 0xc4e4dc, 0xf0f4d4, 0xfffce0], amb: [0.84, 0.84, 0.92] },
    trial: { cols: [0x181828, 0x302c3c, 0x504450, 0x786060, 0xa48870], amb: [0.5, 0.48, 0.6] },
    pools: { cols: [0x3c88c4, 0x74b0d4, 0xb0d4dc, 0xe0ecdc, 0xfcf4dc], amb: [1.04, 1.02, 0.98] },
    poolsDull: { cols: [0x70848c, 0x90a0a0, 0xaeb8b0, 0xc8ccbc, 0xdcd8c4], amb: [0.8, 0.82, 0.82] },
    poolsGold: { cols: [0x5c6ca0, 0xa48ca4, 0xe8b094, 0xfcd494, 0xfff0b8], amb: [1, 0.86, 0.78] },
    night: { cols: [0x0c1030, 0x141c48, 0x243060, 0x3c4878, 0x5c6890], amb: [0.44, 0.48, 0.74] },
  };
  const SKY = { '2:4': 'streetDark', '2:5': 'streetDark', '2:7': 'paradise', '2:14': 'emberNight', '2:15': 'emberNight', '2:16': 'emberNight', '2:17': 'emberNight', '2:20': 'clothsDim', '2:21': 'clothsDim', '2:22': 'clothsDim',
    '2:25': 'clothsDim', '2:26': 'clothsStar', '2:27': 'clothsStar', '2:28': 'clothsStar', '2:29': 'clothsStar', '3:10': 'trial', '3:16': 'poolsDull', '3:17': 'poolsDull', '3:18': 'poolsGold', '3:19': 'poolsGold' };
  const BASE = { street: 'street', cell: 'cell', altar: 'ember', cloths: 'cloths', mounds: 'moon', gate: 'beyond', pools: 'pools', door: 'night' };
  const HORIZON = { street: 160, cell: 200, altar: 190, cloths: 190, mounds: 170, gate: 150, pools: 130, door: 170 };

  // cut stone: how dark at (x, y), with courses `h` high and blocks `w` wide
  const stone = (x, y, w, h, seed) => {
    const c = Math.floor(y / h), xx = x + h2(c, seed) * w;
    return (h2(Math.floor(xx / w), c + seed) - 0.5) * 0.9 + (D.mod(y, h) < 1 || D.mod(xx, w) < 1 ? 0.8 : D.mod(y, h) < 2 ? -0.4 : 0) + (vnoise(x / 6, y / 4, seed) - 0.5) * 0.6;
  };

  // ---------------------------------------------------------------- Ephesus: a street of columns running down to the harbour
  const VX = 240, VY = 152;
  function paintStreet(k) {
    const L = k.layer(480, 270), C = [0xfff4dc, 0xf4d0b0, 0xd8a094, 0xac7888, 0x7c587c, 0x503e68, 0x34294c];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const dx = Math.abs(x + 0.5 - VX), side = dx / 292, down = (y - VY) / 104, g = Math.max(side, down);
      if (g < 0.13) continue;
      if (down > side) {                                             // the paving, lit down the middle by the sun
        const z = 1 / down, u = (x - VX) / down, r = Math.floor(z * 5), xx = u + (r % 2) * 22;
        const lit = clamp(1 - Math.abs(u) / 150, 0, 1);
        L.put(x, y, pick(C, 3.7 - lit * 3.1 + (h2(Math.floor(xx / 44), r) - 0.5) * 0.8 + (D.mod(z * 5, 1) < 0.1 || D.mod(xx, 44) < 1.4 ? 0.8 : 0), x, y));
      } else if (y > VY - 176 * side) {                              // the shaded wall behind the columns, with dark doors
        const z = 1 / side, bay = D.mod(z * 2.2, 1), door = bay > 0.3 && bay < 0.62 && y > VY + side * 20 && y < VY + side * 104;
        L.put(x, y, pick(C, door ? 5.8 : 4.4 + clamp((side - 0.4) * 1.2, 0, 1.4) + stone(z * 60, (y - VY) / side, 20, 13, 11) * 0.5, x, y));
      }
    }
    // the columns, far to near, and the long stone beam they carry
    const zs = [7, 5.4, 4.2, 3.3, 2.6, 2.05, 1.6, 1.25, 0.98];
    for (const side of [-1, 1]) {
      const at = (q) => VX + side * 236 * q;
      for (let i = 0; i < zs.length; i++) {
        const q = 1 / zs[i], cx = at(q), foot = VY + 104 * q, top = VY - 150 * q, w = 12.5 * q;
        for (let y = Math.floor(top); y <= foot; y++) {
          const v = (y - top) / (foot - top), cap = v < 0.075 ? 1.5 - v * 5 : v > 0.965 ? 1.4 : v > 0.94 ? 1.2 : 1 + (v - 0.5) * 0.12;
          for (let d = -w * cap; d <= w * cap; d++) {
            const u = d / (w * cap), inner = -side * u;                // the sun is down the street, on the inner side
            const flute = w > 3 && cap < 1.1 ? Math.cos(u * 3.14 * (w > 7 ? 5 : 3)) * 0.45 : 0;
            L.put(cx + d, y, pick(C, 2.3 - inner * 1.9 + flute + (cap > 1.15 && (y & 1) ? 0.4 : 0), cx + d, y));
          }
        }
        if (i < zs.length - 1) {
          const q2 = 1 / zs[i + 1], xa = at(q), xb = at(q2);
          for (let x = Math.min(xa, xb) - 1; x <= Math.max(xa, xb) + 1; x++) {
            const g = Math.abs(x - VX) / 236, a = VY - 150 * g, h = 30 * g;
            for (let y = a - h; y <= a; y++) { const v = (y - a + h) / h; L.put(x, y, pick(C, v < 0.2 ? 0.8 : v < 0.3 ? 4 : v < 0.62 ? 2.2 + (D.mod(1 / g * 16, 1) < 0.4 ? 0.9 : 0) : v < 0.7 ? 1 : 2.8, x, y)); }
          }
        }
      }
    }
    return { L, stand: R.lampstand(k, 104), tree: D.paintPlant(k, 'oak', 1201, 0.9, [0xfffcc0, 0xf0ec84, 0xc4d060, 0x8cb050, 0x5c8c48]) };
  }
  function street(f, s, A, t, v, n) {
    const E = A.street, P = f.at(1), two = { scale: 2 }, cast = {};
    f.camera(0);
    if (n !== 7) D.shine(f, 240, 146, { r: 9, halo: 120 });
    else D.shine(f, 240, 128, { r: 6, halo: 220 });
    D.drawSea(f, t, 160, [0xfff0c0, 0xe0a88c, 0xa87c88, 0x6c5c80], 0.1);
    const eden = s.track('eden', n === 7 ? 1 : 0, 3.4);
    if (eden > 0) D.place(f, E.tree, 240, 182, { reveal: eden, flat: true });
    f.layer(E.L, 1);
    if (n === 1) for (let i = 0; i < 7; i++) { const k = clamp((v - 0.3 - i * 0.25) / 0.5, 0, 1); for (let a = -3; a <= 3; a++) { const g = (1 - Math.abs(a) / 4) * k * 1.2, x = 240 + (i - 3) * 21, y = 34 + Math.abs(i - 3) ** 1.6 * 2; P.glow(x + a, y, [0.92, 0.96, 1], g); P.glow(x, y + a, [0.92, 0.96, 1], g); } }
    const love = s.track('love', n === 4 ? 0.3 : n === 5 ? (v < 3.2 ? 0.12 : 1) : 1, 2), gone = s.track('gone', n === 5 && v > 0.8 && v < 3.2 ? 1 : 0, 1.4);
    // people going about their work, behind and before the lamp
    if (n === 2) {
      D.drawCrowd(f, s, A.mem, 'tried', 6, (i) => ({ x: [150, 172, 196, 128, 214, 178][i], y: [226, 214, 230, 236, 216, 240][i], dir: 1, hand: i < 3 && v > 1 ? [8, -17] : null, scale: 1.5 }));
      for (const [key, x] of [['falseA', 306], ['falseB', 332]]) cast[key] = { scale: 1.5, person: 'lettersRich', x: v > 2.4 ? x + 80 : x, y: x === 306 ? 224 : 232, dir: v > 2.4 ? 1 : -1, hand: v < 2 ? [8, -16] : null, look: v > 2 ? 'down' : 'ahead' };
    }
    if (n === 3) for (let i = 0; i < 6; i++) { const u = D.mod(i / 6 + t * 0.026, 1), side = i % 2 ? 1 : -1, q = 0.3 + u * 0.75, x = VX + side * (70 + (i % 3) * 22) * q, y = VY + 104 * q - 6; cast[`toil${i}`] = null; D.person(D.scaled(P, Math.round(x), Math.round(y), q < 0.55 ? 1 : q < 0.85 ? 1.5 : 2), Math.round(x), Math.round(y), { who: ['cainan', 'jared', 'amram', 'boaz', 'seth', 'ruth'][i], figure: 'crowd', dir: -side, pose: 'walk', frame: t * 4 + i, hold: 'sack' }); }
    if (n === 4) { cast.coldA = { ...two, person: 'boaz', x: v < 0.4 ? 214 : 118, y: 248, dir: -1, look: 'down' }; cast.coldB = { ...two, person: 'ruth', x: v < 0.4 ? 268 : 366, y: 244, dir: 1, look: 'down' }; }
    if (n === 5) cast.returns = { ...two, person: 'boaz', x: v < 0.3 ? 118 : 196, y: 248, dir: 1, pose: v > 2 ? 'kneel' : 'stand', look: 'down', hand: v > 3 ? [8, -14] : null };
    if (n === 6) { for (const [key, who, x] of [['refA', 'boaz', 190], ['refB', 'ruth', 164]]) cast[key] = { ...two, person: who, x: v > 1.4 ? x + 24 : x, y: 246, dir: v > 1.4 ? 1 : -1 }; cast.nico = { ...two, person: 'lettersRich', x: 84, y: 246, dir: 1, hand: [9, -16], held: (Q, x, y) => R.cup(Q, x, y) }; }
    if (n === 7) D.drawCrowd(f, s, A.mem, 'eaters', 7, (i) => ({ x: Math.round(240 + (i - 3) * 9 + (i % 2) * 3), y: 184 + (i % 3) * 5, dir: i < 3 ? 1 : -1, look: 'up', hand: v > 2 + i * 0.2 ? [5, -21] : null }));
    if (n !== 7) {
      if (gone < 0.98) D.place(f, E.stand, 240, 236, { reveal: 1 - gone * 0.92 });
      if (gone < 0.6) { R.flame(P, t, 240, 236 - 101, 1.15 * (0.3 + love * 0.7)); }
      f.light(240, 134, 150, 0.95 * love * (1 - gone), 1); f.light(240, 214, 130, 0.55 * love * (1 - gone), 1);
    } else { f.light(240, 176, 90, eden * 0.35, 1); for (let i = 0; i < 12; i++) P.glow(240 + Math.cos(i * 2.4) * (10 + i * 2.6), 122 + Math.sin(i * 2.4) * 15 + 4, [1, 0.62, 0.3], eden * 1.2); }
    D.drawCast(f, s, A.mem, cast, { falseA: 306, falseB: 332, coldA: 214, coldB: 268, returns: 118, refA: 190, refB: 164, nico: 84 }, { fade: 0.8, walk: () => ({ pace: 34, max: 4 }) });
  }
  // a golden cup, for a hand
  R.cup = (Q, x, y) => { Q.rect(x - 3, y - 6, 7, 3, 0xffe48c); Q.rect(x - 2, y - 3, 5, 1, 0xd89c40); Q.rect(x, y - 2, 1, 2, 0xc08030); Q.rect(x - 2, y, 5, 1, 0xffd870); };

  // ---------------------------------------------------------------- Smyrna: the prison
  const STAIR = (x) => (x < 286 ? 236 : x > 404 ? 148 : 236 - Math.floor((x - 286) / 11) * 8 - 8);
  function paintCell(k) {
    const L = k.layer(480, 270), C = [0xd8d0cc, 0x8c90a4, 0x5c6484, 0x3c4468, 0x282e4e, 0x181c36, 0x0e1024];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      if (x > 92 && x < 128 && y > 44 && y < 84 && !(y < 58 && Math.hypot(x - 110, y - 62) > 18)) continue;          // the window
      if (x > 414 && x < 454 && y > 76 && y < 148 && !(y < 96 && Math.hypot(x - 434, y - 96) > 20)) continue;       // the door
      const vault = 26 + ((x - 230) / 250) ** 2 * 74, st = STAIR(x);
      let tone;
      if (y < vault) tone = 5 + stone(x + y, Math.hypot(x - 230, y - 270) , 26, 14, 21) * 0.7;
      else if (x > 285 && y >= st) { const step = x < 404 && y < st + 2; tone = step ? 1.2 : 3.9 + stone(x, y, 24, 12, 22) + (x < 404 && D.mod(x - 286, 11) < 1 && y < st + 8 ? 1 : 0); }
      else if (y >= 228) { const p = (y - 228) / 42, d = Math.hypot((x - 210) / 105, (p - 0.36) / 0.5); tone = 1.2 + clamp(d, 0, 2) * 2 + stone((x - 230) / (1 + p * 0.6), Math.sqrt(p) * 44, 46, 11, 23) * 0.8; }
      else { const away = Math.hypot((x - 210) / 230, (y - 190) / 130); tone = 2.5 + away * 1.9 + stone(x, y, 30, 15, 24) * 0.9; }
      if (Math.abs(x - 110) < 24 && y > 36 && y < 90) tone -= 1.6;
      if (Math.abs(x - 434) < 26 && y > 70 && y < 148) tone -= 1.4;
      L.put(x, y, pick(C, tone, x, y));
    }
    for (const x of [99, 106, 113, 120]) for (let y = 44; y < 84; y++) for (let q = 0; q < 2; q++) if (Math.hypot(x - 110, Math.min(0, y - 62)) < 18) L.put(x + q, y, q ? 0x181c36 : 0x3c4468);
    const door = k.layer(42, 74); for (let y = 0; y < 74; y++) for (let x = 0; x < 42; x++) if (!(y < 20 && Math.hypot(x - 21, y - 21) > 21)) door.put(x, y, pick([0xa07858, 0x6c4c48, 0x483440, 0x2c2034], 1.2 + (x % 8 === 0 ? 1.3 : 0) + (y === 20 || y === 52 ? -1 : 0) + (vnoise(x / 2, y / 9, 25) - 0.5), x, y));
    return { L, door };
  }
  function cell(f, s, A, t, v, n) {
    const P = f.at(1), cast = {}, day = s.track('day', n === 8 ? (v < 1.6 ? 0 : 1) : 1, 2.2), open = s.track('cellDoor', n === 10 && v < 3 ? 1 : n === 11 && v > 1 ? 1 : 0, 0.9);
    f.camera(0); D.overcast(f);
    f.layer(A.cell.L, 1);
    if (open < 0.99) f.layer(A.cell.door, 1, { x: 413, y: 75, reveal: 1 - open });
    f.light(434, 130, 90, open * 1.1, 1);
    // ten days go over the floor, and are scored on the wall
    const days = n === 10 ? clamp(Math.floor((v - 3) * 2.4), 0, 10) : n === 11 ? 10 : 0, swing = n === 10 && v > 3 && days < 10 ? D.mod((v - 3) * 2.4, 1) : 0.5, X = lerp(140, 286, swing);
    for (let i = 0; i < days; i++) P.line(166 + i * 7, 146, 167 + i * 7, 158, 0xd8d0cc, 2);
    f.light(X, 236, 92, 1.15 * day, 1); f.light(110, 66, 60, 0.7 * day, 1);
    A.shaft = [X, day];
    const FOUR = [['cellA', 'noah', 178, 244, 'sit', 1], ['cellB', 'ruth', 212, 236, 'sit', -1], ['cellC', 'shem', 240, 248, 'sit', -1], ['cellD', 'cainan', 150, 236, 'stand', 1]];
    FOUR.forEach(([key, person, x, y, pose, dir], i) => {
      if (n === 10 && i > 1 && v < 0.3) return;
      cast[key] = { person, scale: 2, x: n === 11 ? x + 70 : x, dir: n === 11 ? 1 : dir, y, pose: n >= 10 && v > 1 && n === 11 ? 'stand' : pose, look: n === 8 ? (v > 1.8 ? 'up' : 'down') : n === 11 ? 'ahead' : 'down', hand: n === 9 && v > 1 ? [8, -12] : null, turban: (n === 10 && v > 7.4) || n === 11 ? CROWN : undefined,
        held: n === 9 && i === 1 ? (Q, a, b) => { Q.ellipse(a, b - 2, 6, 3, 0xe0a860); Q.ellipse(a - 1, b - 3, 4, 1.4, 0xfcdc98); } : undefined };
    });
    if (n === 9) for (let i = 0; i < 24; i++) { const u = D.mod(h2(i, 31) + t * 0.1, 1); P.glow(150 + h2(i, 32) * 110, 236 - u * 90, [1, 0.8, 0.36], clamp(v - 1, 0, 1) * 1.1 * (1 - u)); }
    if (n === 10 && v < 2.9) for (const [key, x0, x1] of [['g1', 424, 300], ['g2', 440, 318]]) cast[key] = { person: 'lettersWatch', turban: STEEL, scale: 2, x: v < 0.2 ? x0 : v < 1.9 ? x1 : x0, y: undefined, feet: true, dir: -1, hold: 'staff' };
    D.drawCast(f, s, A.mem, cast, { cellA: 178, cellB: 212, cellC: 330, cellD: 300, g1: 424, g2: 440 }, { feet: (x) => STAIR(x) + 2, fade: 0.8, walk: () => ({ pace: 70, max: 2.4 }) });
  }

  // ---------------------------------------------------------------- Pergamos: where the throne of Satan is
  let HILL;
  const HILLSIDE = () => R.through([[0, 236], [70, 226], [130, 196], [176, 150], [206, 112], [232, 98], [340, 98], [372, 122], [404, 166], [452, 204], [520, 226], [600, 236]], 2.4, 41);
  function paintAltar(k) {
    HILL = HILLSIDE();
    const hill = k.layer(600, 200), far = k.layer(600, 70), near = k.layer(600, 70), alt = k.layer(150, 78), C = [0xffd090, 0xe08858, 0xa4504c, 0x6c3444, 0x44223a, 0x28162c];
    D.paintRange(far, { ridge: D.ridge(42, 30, 18, 90, 0.4), cols: [0xb85048, 0x8c3c48, 0x682e44, 0x4c243c], foot: 0xd87048, grain: 28, seed: 42 });
    D.paintRange(hill, { ridge: (x) => HILL(x) - 70, cols: [0xa8503c, 0x743440, 0x4c2438, 0x30182e], grain: 20, strata: 15, light: -1, seed: 43 });
    // terraces of houses going up it, with their lamps lit
    const HOUSE = [0xd07c54, 0x94484a, 0x602e42, 0x3c1e34];
    for (const [x0, x1, seed] of [[96, 150, 44], [392, 452, 46]]) D.paintVillage(hill, { x0, x1, base: (x) => HILL(x) - 70 + 34, cols: HOUSE, rows: 3, seed, lit: 0.6 });
    for (const [x0, x1, b, seed] of [[176, 250, 104, 47], [270, 372, 110, 48], [150, 226, 142, 49], [250, 330, 150, 50], [346, 430, 140, 51]]) D.paintVillage(hill, { x0, x1, base: (x) => b + Math.sin(x / 14) * 2, cols: HOUSE, rows: 2, seed, lit: 0.6 });
    D.paintLand(near, { top: 200, line: (x) => 226 + Math.sin(x / 60) * 7 + vnoise(x / 9, 1, 52) * 3, bottom: 272, seed: 53, cols: [0x5c3040, 0x3c2034, 0x28162a, 0x1a1022], marks: [['stone', 2, [0xa0584c, 0x4c283c, 0x1a1022]], ['grass', 7, [0x8c4848, 0x3c2034, 0x1a1022]]] });
    // the great altar: a colonnade in the shape of a U on a high base, with a broad stair let into the front
    for (let y = 0; y < 78; y++) for (let x = 0; x < 150; x++) {
      const d = Math.abs(x - 75), stair = d < 27 && y > 26, wing = d > 28;
      let tone = 9;
      if (y < 5) tone = 9;
      else if (y < 12) tone = d < 27 ? 9 : 0.8 + (y - 5) * 0.3 + (x % 5 === 0 ? 0.6 : 0);
      else if (y < 34 && wing) { const c = D.mod(d - 28, 8); tone = c < 4 ? 0.7 + c * 0.5 : 4.4; }
      else if (y < 34 && !stair) tone = D.mod(d, 9) < 4 ? 2.2 + D.mod(d, 9) * 0.4 : 4.8;
      else if (stair) tone = y % 4 === 0 ? 0.8 : 2.1 + d / 34;
      else if (y < 37) tone = 0.6;
      else if (y < 62) tone = 1.9 + Math.sin(x * 0.9 + Math.sin(y / 3 + x / 5) * 2) * 1.2 + (vnoise(x / 3, y / 3, 54) - 0.5) * 2;       // the carved giants, a band of moving shadow
      else tone = (y - 62) % 5 === 0 ? 0.7 : 2.6;
      if (tone < 9) alt.put(x, y, pick(C, tone + (x > 75 ? 0.9 : 0), x, y));
    }
    return { hill, far, near, alt };
  }
  function altar(f, s, A, t, v, n) {
    const H = A.altar, P = f.at(1), dark = n >= 14, cast = {};
    f.camera(0);
    if (dark) { D.overcast(f); D.drawStars(f, t, A.stars, 0.6); } else D.shine(f, 90, 196, { r: 20, halo: 170, cols: [0xfff0b0, 0xff9848] });
    f.layer(H.far, 0.3, { x: -40, y: 150 });
    f.layer(H.hill, 1, { x: -40, y: 70 });
    D.place(f, H.alt, 246, 110, { flat: true });
    const cold = s.track('cold', n >= 16 ? 1 : 0, 2);
    if (cold < 0.95) { D.fire(P, t, 246, 62, 9, 20 * (1 - cold), 1); f.light(246, 62, 120, 1.1 * (1 - cold), 1); }
    A.smoke = 1 - cold;
    f.layer(H.near, 1, { x: -40, y: 200 });
    const sword = s.track('sword', n === 12 ? (v < 0.6 ? 0 : 1) : n === 16 ? 1.15 : 0, 1.5);
    if (sword > 0.02) { const X = 392; for (let y = 0; y < 150 * Math.min(1, sword); y++) { const w = y < 14 ? 1.4 : y < 18 ? 13 : 4.4 * (1 - Math.max(0, (y - 108) / 44)); for (let d = -w; d <= w; d++) P.glow(X + d, 16 + y, Math.abs(d) < 0.8 ? [0.76, 0.86, 1] : d < 0 ? [1, 1, 1] : [0.86, 0.9, 1], 1.15); } f.light(X, 100, 120, 0.7 * sword, 1); }
    if (n === 13) {
      // one man, in white, on the stair, between soldiers; and after them only his light
      const gone = clamp((v - 3) / 1.6, 0, 1);
      if (gone < 1) D.person(f.at(1, { reveal: 1 - gone }), 246, 96, { who: 'lettersAntipas', dir: -1, look: 'up' });
      if (v < 3.4) for (const [x, d] of [[230, 1], [262, -1], [220, 1], [272, -1]]) D.person(P, x, 104, { who: 'lettersWatch', turban: STEEL, dir: d, hold: 'staff' });
      for (let y = 0; y < 26; y++) for (let x = -2; x <= 2; x++) if (gone > bayer(x + 246, y)) P.glow(246 + x * (0.5 + y / 26), 96 - 26 + y - gone * 6, [1, 0.96, 0.8], 1.1);
      f.light(246, 84, 60, 0.9, 1);
    }
    if (n === 14 || n === 15) {
      // tables spread before the idol, at the foot of the hill
      const m = n === 14 ? clamp(v - 0.6, 0, 1) : 1;
      for (const [x, y] of [[250, 224], [322, 230], [386, 224]]) { D.fire(P, t + x, x, y, 5, 13, m); f.light(x, y - 8, 56, 0.9 * m, 1); P.rect(x + 12, y - 5, 24, 2, 0xc88058); P.rect(x + 14, y - 3, 2, 5, 0x6c3444); P.rect(x + 32, y - 3, 2, 5, 0x6c3444); for (let i = 0; i < 4; i++) P.rect(x + 14 + i * 5, y - 7, 3, 2, [0xc05040, 0xf0c070, 0xa03840, 0xe0a060][i]); }
      D.drawCrowd(f, s, A.mem, 'feast', 13, (i) => ({ x: 240 + (i % 5) * 38 + (i > 6 ? 14 : 0), y: 228 + (i * 7) % 11, dir: i % 2 ? 1 : -1, hand: Math.sin(t * 1.4 + i * 2) > 0.2 ? [6, -20] : [6, -13] }), { fade: 0.8 });
      cast.stands = { person: 'boaz', scale: 2, x: n === 15 ? 96 : 130, y: 250, dir: n === 15 ? -1 : 1, look: n === 15 ? 'down' : 'ahead' }; cast.tempted = { person: 'shem', scale: 2, x: n === 14 ? 164 : v > 1 ? 214 : 164, y: 252, dir: 1, hand: n === 15 ? [8, -15] : null };
      f.light(120, 224, 50, 0.6, 1);
    }
    if (n === 12) D.drawCrowd(f, s, A.mem, 'pergFolk', 9, (i) => ({ x: 60 + i * 17 + (i % 3) * 8, y: 236 + (i * 5) % 14, dir: 1, look: v > 1 ? 'up' : 'ahead', hand: v > 2 && i % 3 === 0 ? [6, -17] : null }));
    if (n === 16) { cast.stands = { person: 'boaz', scale: 2, x: 96, y: 250, dir: 1, look: 'up' }; cast.tempted = { person: 'shem', scale: 2, x: v > 0.8 ? 150 : 214, y: 252, dir: 1, pose: v > 2.4 ? 'kneel' : 'stand', look: 'down' }; }
    if (n === 17) {
      cast.stands = { person: 'boaz', scale: 2, x: 200, y: 250, dir: 1, look: 'down', hand: [9, -15], held: (Q, x, y) => { const k = clamp(v - 1.6, 0, 1); for (let a = -4; a <= 4; a++) for (let b = -3; b <= 3; b++) if ((a / 4.4) ** 2 + (b / 3.4) ** 2 < 1) Q.glow(x + a, y - 3 + b, b === 0 && Math.abs(a) < 3 && a % 2 === 0 ? [0.7, 0.56, 0.3] : [1, 1, 0.96], 0.4 + k * 0.8); } };
      cast.tempted = { person: 'shem', scale: 2, x: 150, y: 252, dir: 1, pose: 'kneel', look: 'down', hand: v > 1 ? [9, -3] : null };
      f.light(218, 220, 74, 0.5 + clamp(v - 1.6, 0, 1) * 0.7, 1); f.light(160, 244, 50, 0.4, 1);
      for (let i = 0; i < 90; i++) { const u = clamp((v - h2(i, 56) * 2.6) / 1.6, 0, 1); if (u > 0) P.glow(20 + h2(i, 57) * 440, lerp(60, 236 + h2(i, 58) * 30, u), [1, 0.98, 0.9], u < 1 ? 0.7 : 0.95); }
    }
    D.drawCast(f, s, A.mem, cast, { stands: 130, tempted: 164 }, { fade: 0.8 });
  }

  // ---------------------------------------------------------------- Thyatira: the dyers' yard
  const CLOTH = [[14, 84, 172, [0xe85c58, 0xa82c48, 0x601c3c]], [110, 74, 160, [0xc470d0, 0x843c9c, 0x4c2468]], [196, 92, 178, [0xf04c5c, 0xb02050, 0x641440]], [300, 78, 162, [0x7c74e0, 0x4c40a8, 0x2c2468]], [388, 86, 174, [0xd85cb0, 0x982c80, 0x541c54]]];
  const HID = [[44, 1], [150, 3], [224, 0], [260, 2], [340, 5], [430, 4]];
  const SIN = Array.from({ length: 256 }, (_, i) => Math.sin(i / 40.74) * 0.6);
  function paintDyers(k) {
    // each cloth's three colours, and what the sun makes of them, step by step
    const tones = CLOTH.map(([, , , C]) => C.map((c) => { const r = D.rgb(c), steps = []; for (let i = 0; i < 11; i++) { const g = (i / 12) * 0.62; steps.push([r[0] * 0.8 + g * 0.7, r[1] * 0.8 + g * 0.36, r[2] * 0.8 + g * 0.16]); } steps.flat = r; return steps; }));
    const land = k.layer(560, 90), vat = k.layer(64, 40), shelf = k.layer(70, 60), bed = k.layer(84, 34);
    D.paintLand(land, { top: 184, line: 192, bottom: 272, seed: 61, cols: (x, y) => { const st = vnoise(x / 22, y / 6, 62); return st > 0.86 ? [0xd0988c, 0xb07880, 0x885c70, 0x644458] : [0xf0d8a4, 0xd8b484, 0xb48c70, 0x8c6860]; }, marks: [['stone', 5, [0xfff0cc, 0xb89478, 0x745458]]] });
    for (let y = 0; y < 40; y++) for (let x = 0; x < 64; x++) { const u = (x - 32) / 30; if (Math.hypot(u, (y - 10) / 9) < 1) vat.put(x, y, Math.hypot(u, (y - 10) / 9) < 0.76 ? 0xffffff : pick([0xfff0d4, 0xdcb898, 0xa88078], 0.5 + (y < 10 ? 1 : 0) + h2(Math.floor(x / 7), 1) * 0.8, x, y)); else if (y > 10 && Math.abs(u) < 1 - (y - 10) * 0.004) vat.put(x, y, pick([0xf4dcb8, 0xc89c80, 0x906868, 0x604858], 0.6 + (u + 1) * 0.9 + stone(x, y, 12, 8, 63) * 0.8, x, y)); }
    for (let y = 0; y < 60; y++) for (let x = 0; x < 70; x++) if (y % 22 > 18 || x < 4 || x > 65) shelf.put(x, y, pick([0xc09060, 0x906448, 0x5c403c], 0.8 + (vnoise(x / 8, y, 64) - 0.5) * 2, x, y));
    for (let y = 12; y < 34; y++) for (let x = 0; x < 84; x++) if (y < 24 || x < 6 || x > 77) bed.put(x, y, y < 18 ? pick([0xf4a0a0, 0xc85c70, 0x8c3454], 0.4 + (y - 12) / 4 + Math.sin(x / 5) * 0.4, x, y) : pick([0xb48058, 0x7c5044, 0x4c3038], 0.7 + (y - 18) / 6, x, y));
    const shadow = HID.map(([, who]) => { const L = k.layer(60, 74); D.person(D.scaled(L, 30, 72, 2), 30, 72, { who: D.FOLK[who], dir: who % 2 ? 1 : -1 }); return L; });
    return { land, vat, shelf, bed, shadow, tones };
  }
  function cloths(f, s, A, t, v, n) {
    const T = A.cloths, P = f.at(1), cast = {}, star = n >= 26, wind = s.track('gust', n === 25 ? 2.6 : 1, 1.4), sunX = 252, sunY = 96;
    f.camera(0);
    if (star) { D.overcast(f); D.drawStars(f, t, A.stars, 0.5); } else D.shine(f, sunX, sunY, { r: 15, halo: 190 });
    const seen = s.track('seen', n === 18 ? 0.25 : n === 23 ? 1 : 0, 1.8), glare = s.track('glare', star ? 0.05 : n >= 20 && n <= 22 ? 0.25 : n === 25 ? 0.3 : 1, 2);
    const lifted = s.track('lifted', star ? 1 : 0, 3);
    f.layer(T.land, 1, { x: -40, y: 184 });
    // poles and their rope, then the wet cloth, which the sun shines through
    for (const x of [6, 104, 192, 294, 382, 476]) for (let y = 12; y < 214; y++) { P.put(x, y, 0x7c5448); P.put(x + 1, y, 0x5c3c40); P.put(x + 2, y, 0x3c2834); }
    CLOTH.forEach(([x0, w, foot, C], q) => {
      const top = 20, end = lerp(foot, top + 26 + q * 5, lifted), hid = HID.map((h, i) => [h, i]).filter(([h]) => h[0] > x0 && h[0] < x0 + w);
      const tones = T.tones[q], tall = 190, sway = [], turn = [];
      for (let y = 0; y < tall; y++) { sway.push(Math.sin(y / 26 + t * 1.3 + q * 2) * 2.4 * wind); turn.push(Math.sin(y / 34 + q) * 1.4 + t * 0.7); }
      for (let x = 0; x < w; x++) {
        const u = x / w, wave = Math.sin(x / 9 + t * 1.5 + q) * 2 * wind, sag = Math.round(Math.sin(u * 3.14) * 5), last = Math.min(top + tall, end + wave);
        for (let y = top; y < last; y++) {
          const px = x0 + x + Math.round(sway[y - top] * (y - top) / (end - top)), dx = px - sunX, dy = y - sunY;
          let through = glare * Math.max(0, Math.min(1, 1.3 - (dx * dx + dy * dy) / 34000));
          if (seen > 0.02) for (const [h, i] of hid) { const lx = px - h[0] + 30, ly = y - 92; if (lx >= 0 && lx < 60 && ly >= 0 && ly < 74 && T.shadow[i].mask[ly * 60 + lx]) through *= 1 - seen * 0.92; }
          const c = Math.max(0, Math.min(2, Math.floor(0.6 + SIN[Math.floor((x / 5.5 + turn[y - top]) * 40.74) & 255] + bayer(px, y) - through * 1.1)));
          if (through > 0.25) P.glow(px, y + sag, tones[c][Math.floor((through - 0.25) * 12)], 1); else P.put(px, y + sag, tones[c].flat);
        }
      }
    });
    for (let x = 4; x < 480; x++) P.put(x, 19 + Math.abs(Math.sin((x - 6) / 30)) * 3, 0x5c3c40);
    // the vats
    for (const [x, y, c] of [[74, 236, 0x8c2c78], [408, 240, 0xc02c48]]) { D.place(f, T.vat, x, y); for (let i = 0; i < 9; i++) for (let a = -20; a <= 20; a++) if (Math.hypot(a / 22, (i - 4) / 6) < 1) P.put(x + a, y - 33 + i, Math.sin(a / 3 + i + t * 2) > 0.8 ? mixc(c, 0xffffff, 0.45) : c); }
    if (n === 18) for (const e of [-1, 1]) for (let q = 0; q < 1; q++) f.light(sunX, sunY, 200, 0.7, 1);
    if (n === 19 || n === 24 || n === 18) {
      cast.dyer = { person: 'boaz', scale: 2, x: 120, y: 244, dir: -1, pose: n === 24 ? 'sit' : 'stand', hand: n === 19 ? [9, -11 - Math.round(Math.sin(t * 2) * 3)] : null };
      cast.helper = { person: 'ruth', scale: 2, x: n === 19 ? 236 : 176, y: 240, dir: n === 19 ? 1 : -1, hold: n === 19 ? 'jar' : undefined, pose: n === 24 ? 'sit' : 'stand', smile: true };
      cast.elder = { person: 'noah', old: true, scale: 2, x: 284, y: 246, dir: -1, pose: n === 18 ? 'stand' : 'sit', hand: n === 19 && v > 1.4 ? [8, -13] : null, look: n === 18 ? 'up' : 'ahead' };
      cast.porter = { person: 'cainan', scale: 2, x: n === 19 ? (v < 0.3 ? 470 : 344) : 344, y: 250, dir: -1, hold: n === 24 && v > 1 ? undefined : 'sack' };
      if (n === 24 && v > 1) { P.ellipse(362, 247, 8, 5, (x, y) => (y < 246 ? 0xd8a870 : 0x98704c)); f.light(240, 214, 130, 0.5, 1); }
    }
    if (n >= 20 && n <= 22) {
      const down = n === 22, X = 250;
      if (down) D.place(f, T.bed, X, 246);
      else { P.rect(X - 14, 236, 30, 10, 0x8c2c50); P.rect(X - 14, 234, 30, 3, 0xe08090); }
      D.person(D.scaled(P, X, down ? 228 : 236, 2), X, down ? 228 : 236, { who: 'lettersSeer', dir: 1, pose: down ? 'lie' : 'sit', hand: !down && Math.sin(t * 1.4) > -0.3 ? [9, -16] : null, turban: down ? undefined : CROWN, blink: t % 4 < 0.12 });
      if (!down) { P.rect(276, 232, 26, 3, 0xc88860); P.rect(279, 235, 3, 9, 0x7c5044); P.rect(296, 235, 3, 9, 0x7c5044); P.ellipse(286, 230, 6, 3, 0xb04c48); R.cup(P, 296, 231); }
      D.drawCrowd(f, s, A.mem, 'taught', 5, (i) => ({ scale: 2, x: [310, 334, 356, 176, 152][i], y: [246, 240, 252, 250, 242][i], dir: i < 3 ? -1 : 1, look: down ? 'down' : 'ahead', pose: down && v > 1.4 ? 'kneel' : 'stand' }), { fade: 0.8 });
      f.light(X, 214, 70, down ? 0.25 : 0.8, 1); 
      if (n === 21) { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.28 + 0.3; if (v > i * 0.35) P.glow(X + Math.cos(a) * 34, 206 + Math.sin(a) * 26, [1, 0.8, 0.4], 0.9 * (1 - i / 16)); } }
    }
    if (n === 23) { cast.dyer = { person: 'boaz', scale: 2, x: 120, y: 246, dir: 1, look: 'down', pose: v > 2 ? 'kneel' : 'stand' }; cast.helper = { person: 'ruth', scale: 2, x: 320, y: 248, dir: -1, look: 'up' }; }
    if (n === 25) { const hold = (Q, x, y) => { for (let j = -8; j < 14; j++) Q.rect(x - 2, y + j, 5, 1, j % 4 ? 0xb02050 : 0xf04c5c); }; cast.dyer = { person: 'boaz', scale: 2, x: 196, y: 244, dir: 1, hand: [7, -21], held: hold }; cast.helper = { person: 'ruth', scale: 2, x: 292, y: 242, dir: -1, hand: [7, -21], held: hold }; f.light(244, 206, 90, 0.5, 1); }
    if (n >= 26) {
      const broke = n === 27 ? clamp((v - 1.4) / 0.6, 0, 1) : n > 27 ? 1 : 0;
      cast.over = { person: 'boaz', scale: 2, x: 214, y: 238, dir: 1, look: n === 28 ? 'up' : 'ahead', hand: n === 27 ? (v > 1.2 ? [10, -13] : [5, -23]) : n === 28 ? [8, -20] : null, held: n === 26 || n === 27 ? (Q, x, y, d) => { for (let i = -10; i < 26; i++) { const flat = n === 27 && v > 1.2; Q.rect(flat ? x + d * i : x, flat ? y : y - i, 2, 2, i % 6 ? 0x90a0b8 : 0xe4ecf8); } } : undefined };
      cast.helper = { person: 'ruth', scale: 2, x: 164, y: 246, dir: 1, look: n >= 28 ? 'up' : 'ahead' }; cast.elder = { person: 'noah', old: true, scale: 2, x: 138, y: 238, dir: 1, look: n >= 28 ? 'up' : 'ahead' };
      if (n >= 27) { D.place(f, T.shelf, 298, 246); for (let i = 0; i < 6; i++) { const x = 274 + (i % 3) * 21, y = 204 + Math.floor(i / 3) * 22, C = [0xf0b080, 0xc47850, 0x844c3c]; if (broke === 0) { P.ellipse(x, y, 7, 7, (a) => C[a < x - 1 ? 0 : a < x + 4 ? 1 : 2]); P.rect(x - 3, y - 10, 7, 3, C[0]); } else for (let j = 0; j < 7; j++) { const g = Math.min(1, broke + (n > 27 ? 1 : 0)), px = x + (h2(i, j) - 0.4) * 46 * g, py = lerp(y, 246 + h2(j, i) * 10, g * g); P.poly([[px, py], [px + 5, py + 1], [px + 2, py + 5]], C[j % 3]); } } }
      f.light(214, 208, 76, 0.7, 1);
      const rise = s.track('mstar', n >= 28 ? 1 : 0, 3.4);
      if (rise > 0) { const X = 250, Y = Math.round(lerp(176, 92, rise)); for (let a = -26; a <= 26; a++) { const g = (1 - Math.abs(a) / 27) ** 2 * 1.5; if (g < 0.85) continue; P.glow(X + a, Y, [1, 1, 0.94], g); P.glow(X, Y + a, [1, 1, 0.94], g); } for (let a = -4; a <= 4; a++) for (let b = -4; b <= 4; b++) if (Math.abs(a) + Math.abs(b) < 6) P.glow(X + a, Y + b, [1, 1, 1], 1.3); f.light(X, Y, 230, 0.9 * rise, 1); }
      if (n === 29) D.drawCrowd(f, s, A.mem, 'hearT', 6, (i) => ({ scale: 2, x: v < 0.2 ? (i % 2 ? 500 : -20) : [92, 330, 356, 60, 384, 306][i], y: [244, 252, 244, 252, 250, 254][i], dir: i % 2 || i === 4 ? -1 : 1, look: 'up' }));
    }
    D.drawCast(f, s, A.mem, cast, { dyer: 120, helper: 176, elder: 284, porter: 470, over: 214 }, { fade: 0.8, walk: () => ({ pace: 52, max: 3 }) });
  }

  // ---------------------------------------------------------------- Sardis: a name that it lives, and it is dead
  const DOME = (c, w, h) => (x) => { const u = Math.abs(x - c) / w; return u < 1 ? h * Math.cos(u * 1.571) ** 0.8 : 0; };
  function paintMounds(k) {
    const S = [k.layer(600, 120), k.layer(600, 150), k.layer(600, 130)], wall = k.layer(600, 70), M = [0xd0e4c8, 0x90b0a4, 0x5c8080, 0x385860];
    const a = [DOME(60, 70, 40), DOME(190, 60, 34), DOME(440, 84, 46), DOME(560, 60, 34)], b = [DOME(300, 150, 104), DOME(520, 80, 44)], c = [DOME(80, 130, 62), DOME(470, 120, 54)];
    const over = (list, foot) => (x) => foot - Math.max(...list.map((d) => d(x))) + Math.sin(x / 31) * 1.2;
    D.paintRange(S[0], { ridge: over(a, 90), cols: M.map((q) => mixc(q, 0x7ca498, 0.5)), grain: 60, light: 1, seed: 71 });
    D.paintRange(S[1], { ridge: over(b, 126), cols: M, grain: 60, light: 1, seed: 72 });
    D.paintRange(S[2], { ridge: over(c, 90), cols: [0x84a498, 0x507474, 0x305058, 0x1e383e], grain: 60, light: 1, seed: 73 });
    // each has a small dark door in its foot
    for (const [L, x, y] of [[S[1], 300, 128], [S[2], 100, 92], [S[2], 456, 92], [S[0], 440, 92], [S[0], 60, 92]]) { for (let j = 0; j < 15; j++) for (let i = -5; i <= 5; i++) L.put(x + i, y - j, j > 12 || Math.abs(i) > 3 ? 0xb8ccb8 : 0x0c1c24); }
    for (let y = 0; y < 70; y++) for (let x = 0; x < 600; x++) { const crenel = y < 12 && D.mod(x, 34) > 20; if (crenel) continue; wall.put(x, y, y < 26 ? pick([0xb0c4b4, 0x6c8c88, 0x446468, 0x2c464e], (y < 2 || (y < 14 && y > 11 && D.mod(x, 34) > 20) ? 0.2 : 1.6) + stone(x, y, 17, 9, 74), x, y) : pick([0x94aca0, 0x58787a, 0x38545c, 0x233b44, 0x162830], 0.9 + (y - 26) / 16 + stone(x, (y - 26) * 1.2, 40, 12, 75), x, y)); }
    return { S, wall, cyp: D.paintPlant(k, 'cypress', 76, 1.3, [0x5c8078, 0x3c5c5c, 0x243e44, 0x142a30, 0x0c1c22]) };
  }
  function mounds(f, s, A, t, v, n) {
    const M = A.mounds, P = f.at(1), cast = {};
    f.camera(0); D.drawStars(f, t, A.stars, 0.7);
    D.moon(f, 372, 62, 1, 17);
    if (n === 1) for (let i = 0; i < 7; i++) { const g = clamp((v - i * 0.3) / 0.5, 0, 1); for (let a = -4; a <= 4; a++) { const q = (1 - Math.abs(a) / 5) * g * 1.3, x = 116 + i * 25, y = 64 - Math.round(Math.sin(i / 6 * 3.14) * 26); P.glow(x + a, y, [0.9, 1, 0.96], q); P.glow(x, y + a, [0.9, 1, 0.96], q); } }
    f.layer(M.S[0], 1, { x: -60, y: 88 });
    f.layer(M.S[1], 1, { x: -60, y: 66 });
    if (n === 4 || n === 5) {
      // the few who have not soiled their clothes, going up over the greatest of them
      [0, 1, 2, 3].forEach((i) => { const u = (n === 4 ? clamp(v / 9, 0, 1) * 0.42 : 0.42) - i * 0.055, x = Math.round(lerp(150, 312, u + 0.2)), y = Math.round(66 + 126 - DOME(240, 150, 104)(x)) + 2; D.person(P, x, y, { who: ['noah', 'ruth', 'cainan', 'jochebed'][i], cloth: LIGHT, dir: n === 5 ? -1 : 1, pose: n === 4 && v < 9 ? 'walk' : 'stand', look: n === 5 ? 'up' : 'ahead', frame: t * 4 + i }); f.light(x, y - 14, 34, 0.8, 1); });
    }
    if (n === 5) { const o = smooth(clamp((v - 0.6) / 1.6, 0, 1)); for (let y = 0; y < 34; y++) for (let x = -46 * o; x <= 46 * o; x++) { const bend = Math.sin(Math.abs(x) / 46 * 2.2) * 5, line = y % 6 === 3 && Math.abs(x) > 5 && Math.abs(x) < 40 && h2(Math.floor(x / 4), y) > 0.2; P.glow(112 + x, 74 + y - bend, line ? [0.86, 0.62, 0.24] : Math.abs(x) < 1 ? [0.8, 0.76, 0.6] : [1, 0.98, 0.86], line ? 0.9 : 1); } f.light(112, 90, 120, 0.9 * o, 1); }
    f.layer(M.S[2], 1, { x: -60, y: 126 });
    D.place(f, M.cyp, 64, 218, { flat: true }); D.place(f, M.cyp, 88, 222, { flat: true }); D.place(f, M.cyp, 440, 220, { flat: true });
    f.layer(M.wall, 1, { x: -60, y: 204 });
    const awake = n === 6 || (n === 2 && v > 1.5);
    for (const [key, x, who, d] of [['w1', 168, 'lettersWatch', 1], ['w2', 316, 'lettersWatch', -1]]) cast[key] = { person: who, turban: STEEL, scale: 2, x, y: 246, dir: d, pose: n === 6 && v > 0.8 ? 'stand' : 'sit', look: awake ? 'up' : 'down', blink: !awake, hold: n === 6 && v > 1.4 ? 'staff' : undefined };
    const flame = s.track('sardLamp', n === 1 || n === 3 ? 0.35 : n === 2 ? (v < 2 ? 0.2 : 1) : 0.8, 1.4);
    P.rect(238, 238, 9, 8, 0x6c8c88); P.rect(236, 236, 13, 3, 0xb0c4b4); P.rect(240, 233, 7, 3, 0xc88850); R.flame(P, t, 243, 233, 0.75 * flame); f.warmColor = [1, 0.84, 0.56]; f.light(243, 226, 74, flame * 1.1, 1);
    if (n === 2) cast.keeper = { person: 'ruth', scale: 2, x: v < 0.3 ? 120 : 220, y: 250, dir: 1, look: 'down', hand: v > 1.8 ? [9, -13] : null, pose: 'stand' };
    if (n === 3) { const x = Math.round(lerp(-20, 480, clamp(v / 9, 0, 1))); D.person(D.scaled(P, x, 252, 2), x, 252, { who: 'lettersWatch', cloth: [0x20343c, 0x142630, 0x0c1a22], turban: [0x20343c, 0x142630], dir: 1, pose: 'walk', frame: t * 5, look: 'ahead', figure: 'thief' }); f.light(x, 220, 40, 0.4, 1); }
    D.drawCast(f, s, A.mem, cast, { w1: 168, w2: 316, keeper: 120 }, { fade: 0.8 });
  }

  // ---------------------------------------------------------------- Philadelphia: an open door
  const DX0 = 182, DX1 = 298, DTOP = 46, DFOOT = 226;
  function paintGate(k) {
    const wall = k.layer(480, 270), leaf = k.layer(58, 180), far = k.layer(200, 90), hill = k.layer(200, 80), C = [0xd4d8e8, 0x949cc0, 0x5c6898, 0x3c4678, 0x282e58, 0x1a1e40, 0x10122c];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const inside = x >= DX0 && x < DX1 && y >= DTOP && y < DFOOT; if (inside) continue;
      const jamb = Math.max(DX0 - x, x - DX1 + 1, DTOP - y);
      if (y >= DFOOT) { const p = (y - DFOOT) / 44; wall.put(x, y, pick(C, 3.4 + stone((x - 240) / (1 + p * 0.8), Math.sqrt(p) * 44, 48, 13, 81) - (y < DFOOT + 2 ? 1.6 : 0) + Math.abs(x - 240) / 260, x, y)); } else wall.put(x, y, jamb < 14 ? pick(C, jamb < 2 ? 0.2 : jamb % 5 < 1 ? 3 : 1.3 + jamb * 0.08, x, y) : pick(C, 2.7 + clamp((jamb - 14) / 170, 0, 1) * 1.8 + stone(x, y, 46, 22, 82), x, y));
    }
    for (let y = 0; y < 180; y++) for (let x = 0; x < 58; x++) { const px = D.mod(x - 5, 26), py = D.mod(y - 8, 44), rim = px < 2 || py < 2 || x < 3 || x > 55, stud = Math.hypot(px - 13, py - 22) < 5; leaf.put(x, y, pick([0xffe0a0, 0xd8944e, 0xa8663a, 0x784430, 0x4c2c2c], stud ? 0.4 + Math.hypot(px - 10, py - 19) * 0.36 : rim ? 0.8 : 2.5 + (py < 5 || px < 5 ? 0.9 : 0) + (vnoise(x / 5, y / 9, 83) - 0.5), x, y)); }
    D.paintRange(far, { ridge: D.ridge(84, 34, 26, 50, 0.5), cols: [0xe4f0f4, 0xb0ccdc, 0x8cb0cc, 0x7498bc], foot: 0xe8f4e4, grain: 18, snow: 9, seed: 84 });
    D.paintLand(hill, { top: 150, line: (x) => 158 + Math.sin(x / 26) * 5, bottom: 230, seed: 85, cols: [0xe4f0a4, 0xb4d078, 0x80b05c, 0x58904c], marks: [['grass', 12, [0xf0f8b8, 0x8cb85c, 0x4c7c44]], ['grass', 3, [0xffffff, 0xf8c8a0, 0xc47080]]], over: (x, y, p) => D.trail(x, y, 100 + Math.sin(y / 11) * 10 * (1 - p), 3 + p * 26, [0xfff4d4, 0xe4cca0], 86) });
    return { wall, leaf, far, hill, tree: D.paintPlant(k, 'oak', 87, 0.5, [0xf0f4a0, 0xb8d468, 0x80b050, 0x508440, 0x306040]) };
  }
  function gate(f, s, A, t, v, n) {
    const G = A.gate, P = f.at(1), open = s.track('gateOpen', n === 7 ? (v < 1.2 ? 0.04 : 1) : 1, 3.6), storm = s.track('gateStorm', n === 10 ? 1 : 0, 2), cast = {};
    f.camera(0);
    D.shine(f, 262, 82, { r: 9, halo: 130 });
    f.layer(G.far, 0.4, { x: 140, y: 102 }); f.layer(G.hill, 1, { x: 140, y: 150 });
    D.place(f, G.tree, 204, 186, { flat: true });
    D.windGrass(P, t, [184, 296, 166, 224], [0xfcffd0, 0x7cac54], { count: 60, seed: 88 });
    D.flock(P, t, 5, 74, 0x4c6c8c);
    const city = s.track('gateCity', n >= 12 ? 1 : 0, 3.4);
    if (city > 0.01) for (let i = 0; i < 15; i++) { const h = [12, 20, 16, 28, 22, 36, 46, 60, 44, 38, 26, 30, 18, 22, 12][i], x = 206 + i * 5, y0 = 122 + Math.round((1 - city) * -90); for (let y = 0; y < h; y++) for (let q = 0; q < 5; q++) if (city > bayer(x + q, y) * 0.9) P.glow(x + q, y0 - y, y % 7 === 3 && q % 2 ? [0.96, 0.72, 0.3] : [1, 0.94 - (q / 5) * 0.12, 0.62], 1.05); }
    f.layer(G.wall, 1);
    // two leaves of bronze, turning back toward us as they open
    const w = Math.round(58 * (1 - open * 0.84));
    for (const side of [0, 1]) for (let x = 0; x < w; x++) { const sx = Math.min(57, Math.floor(x / w * 58)), px = side ? DX1 - 1 - x : DX0 + x, lean = open * (x / w) * 9; for (let y = 0; y < 180; y++) { const i = (y * 58 + sx) * 3, d = 1 - open * 0.25; P.put(px, DTOP + y * (1 + lean / 180), [G.leaf.alb[i] * d, G.leaf.alb[i + 1] * d, G.leaf.alb[i + 2] * d]); } }
    A.gateLight = open * (1 - storm * 0.55);
    f.light(240, 224, 150, A.gateLight * 1.1, 1);
    const pillar = s.track('pillar', n === 12 && v > 1.4 ? 1 : n === 13 ? 1 : 0, 2.6);
    if (n === 7) { cast.key = { person: 'jesus', scale: 1.5, x: 240, y: 234, dir: 1, look: 'up', hand: v < 1.6 ? [7, -18] : [8, -14], held: (Q, x, y) => { Q.rect(x, y - 3, 11, 2, 0xffe08c); Q.rect(x + 8, y - 1, 2, 3, 0xffe08c); Q.ellipse(x - 1, y - 2, 3, 3, (a, b) => (Math.hypot(a - x + 1, b - y + 2) > 1.3 ? 0xffd060 : null)); } }; f.light(240, 214, 50, 0.7, 1); }
    const FEW = [[214, 240, 'noah'], [236, 246, 'ruth'], [262, 242, 'cainan'], [284, 248, 'jochebed'], [196, 250, 'son']];
    if (n >= 8) FEW.forEach(([x, y, who], i) => {
      if (n >= 12 && i === 2) return;
      cast[`few${i}`] = { person: who, scale: 1.5, x: n === 8 && v < 0.3 ? 240 + (i - 2) * 80 : n === 9 ? 212 + i * 13 : x, y, dir: n === 9 ? (i < 3 ? -1 : 1) : i < 2 || i === 4 ? 1 : -1, look: n === 10 ? 'down' : n >= 12 ? 'up' : 'ahead', turban: n >= 11 ? CROWN : undefined, hand: n === 13 && v > 0.6 + i * 0.5 ? [8, -20] : n === 11 && v > 1 ? [5, -25] : n === 9 && v > 3 ? [7, -13] : null, cloth: n >= 12 ? LIGHT : undefined };
    });
    if (n === 9) D.drawCrowd(f, s, A.mem, 'bow', 8, (i) => ({ scale: 1.5, x: (v < 0.3 ? [-60, 60] : [0, 0])[i % 2] + (i % 2 ? 316 + i * 13 : 170 - i * 14), y: 240 + (i * 5) % 14, dir: i % 2 ? -1 : 1, look: 'down', pose: v > 2.4 ? 'kneel' : 'stand' }), { fade: 0.8 });
    if (n >= 12) {
      const h = 176 * pillar; for (let j = 0; j < 30 + h; j++) { const y = 226 - j; if (y < DTOP) break; for (let d = -7; d <= 7; d++) { const cap = j < 6 || j > h + 18 ? 1.2 : 1; if (Math.abs(d) <= 6 * cap && pillar > bayer(d + 240, y) * 0.95) P.glow(262 + d, y, [1, 0.98 - (d + 7) * 0.012, 0.9 - Math.abs(d % 3) * 0.08 - (d + 7) * 0.02], 1.05); } }
      if (pillar < 0.9) D.person(D.scaled(f.at(1, { reveal: 1 - pillar }), 262, 226, 1), 262, 226, { who: 'cainan', cloth: LIGHT, turban: CROWN, dir: -1, look: 'up' });
      for (let i = 0; i < 7; i++) if (pillar > 0.95) P.rect(259, 120 + i * 8, 7 - (i % 3), 2, 0xc89040);
      f.light(262, 170, 90, pillar * 0.7, 1);
    }
    D.drawCast(f, s, A.mem, cast, { key: 240, few0: 80, few1: 160, few2: 262, few3: 330, few4: 400 }, { fade: 0.8, walk: () => ({ pace: 50, max: 2.6 }) });
  }

  // ---------------------------------------------------------------- Laodicea: the white terraces, and the warm water
  const STEP = [88, 109, 134, 163, 196, 234], HANG = [12, 14, 17, 20, 24, 30], WIDE = [62, 74, 88, 104, 122, 146];
  // each basin bulges toward us, and hangs a little higher or lower than the one beside it
  const RIM = (i, x) => {
    const q = (x + i * 37 + Math.sin(i * 5) * 40 + 200) / WIDE[i], b = Math.floor(q), u = (q - b) * 2 - 1;
    return STEP[i] + (h2(b, i + 90) - 0.5) * (5 + i * 2) + Math.sqrt(1 - u * u) * (7 + i * 2) - (x - 240) * 0.035;
  };
  function paintPools(k) {
    const L = k.layer(520, 270), far = k.layer(560, 80);
    D.paintRange(far, { ridge: D.ridge(91, 40, 24, 130, 0.3), cols: [0xc4d8e4, 0x9cbcd4, 0x7ca0c4, 0x6888b0], foot: 0xdce8e4, grain: 30, seed: 91 });
    for (let x = 0; x < 520; x++) for (let i = 0; i < 6; i++) {
      const r = Math.round(RIM(i, x)), end = i === 5 ? 270 : RIM(i + 1, x) + 1, flute = Math.sin(x / (2.2 + i * 0.35)) * 0.6 + Math.sin(x / 6.1 + i) * 0.5, hang = HANG[i] + Math.max(0, flute) * 5;
      for (let y = r; y <= end && y < 270; y++) {
        const d = y - r;
        if (d < 2) L.put(x, y, 0xffffff);
        else if (d < hang) L.put(x, y, pick([0xffffff, 0xf4f0ec, 0xd4d8e4, 0xa4b4d0, 0x7c90b8], 0.5 + d / hang * 2.6 - flute * 0.9, x, y));
        else L.put(x, y, pick([0x3c94b8, 0x54b4cc, 0x88d8e0, 0xd0f4f0], (d - hang) / Math.max(4, end - r - hang) * 3.2 + (vnoise(x / 9, y / 2, 92) - 0.5) * 0.7, x, y));
      }
    }
    return { L, far };
  }
  function pools(f, s, A, t, v, n) {
    const L = A.pools, P = f.at(1), cast = {}, rows = (i, x) => Math.round(RIM(i, x + 20)) + 2;
    f.camera(0);
    const dull = s.track('dull', n === 16 || n === 17 ? 1 : 0, 2);
    if (dull < 0.5) D.shine(f, n >= 18 ? 330 : 120, n >= 18 ? 74 : 44, { r: 10, halo: 150 }); else D.overcast(f);
    D.drift(f, t, A.cloud, 0.08, 1.2, { x: -70, y: 40 });
    f.layer(L.far, 0.3, { x: -40, y: 52 });
    f.layer(L.L, 1, { x: -20 });
    A.hot = n === 15 ? clamp(v / 1.4, 0, 1) * (v < 4 ? 1 : 0.4) : n === 16 ? 0.2 : 0.5;
    for (let i = 0; i < 120; i++) { const q = Math.floor(h2(i, 93) * 6), x = Math.round(h2(i, 94) * 480), y = rows(q + 1, x) - 4 - h2(i, 95) * (3 + q); if (q < 5 && Math.sin(t * 2 + i * 1.7) > 0.1) P.rect(x, y, 4 + (i % 4), 1, n >= 18 ? 0xfff0c0 : 0xecfffc); }
    if (n === 14) { const k = clamp((v - 0.5) / 2, 0, 1); f.light(240, 150, 260, 0.35 * k, 1); D.drawCrowd(f, s, A.mem, 'bathers', 9, (i) => { const x = 40 + i * 50 + (i % 3) * 9; return { x, y: rows(i % 3 + 2, x), dir: i % 2 ? 1 : -1 }; }); }
    if (n === 15) { cast.tests = { person: 'boaz', scale: 1.5, x: 210, y: rows(4, 210), dir: 1, pose: 'kneel', look: 'down', hand: v > 1 ? [9, -1] : null }; cast.wait1 = { person: 'ruth', scale: 1.5, x: 170, y: rows(4, 170), dir: 1 }; f.light(222, 200, 50, 0.4, 1); }
    if (n === 16) {
      cast.tests = { person: 'boaz', scale: 1.5, x: 210, y: rows(4, 210), dir: v > 1 ? -1 : 1, look: 'down', hand: v > 1 ? [6, -20] : null };
      // it goes over every edge, one below another
      const k = clamp((v - 0.8) / 1.6, 0, 1);
      for (let i = 1; i < 6; i++) for (let q = 0; q < 6; q++) {
        const x0 = 14 + q * 84 + h2(i, q) * 40, w = 5 + i * 1.6, a = rows(i, x0);
        for (let x = -w; x <= w; x++) { const top = rows(i, x0 + x); for (let y = 0; y < (HANG[i] + 5) * k; y++) if (Math.sin(x * 1.2 + Math.sin(y / 5 - t * 6 + q) * 0.7) > 0.1) P.put(x0 + x, top + y, Math.sin(x * 1.9 + y / 3 - t * 9) > 0 ? 0xc8dcd8 : 0x90b4bc); }
      }
    }
    const X = 250, Y = rows(4, X);
    if (n === 17) {
      cast.rich = { person: 'lettersRich', scale: 2, turban: CROWN, x: X, y: Y, dir: 1, smile: true, hand: v < 2 ? [8, -17] : null, held: v < 3 ? R.cup : undefined, look: 'ahead' };
      for (const [dx, w] of [[-44, 11], [-30, 8], [30, 9]]) { P.rect(X + dx - w, Y - 9, w * 2, 9, 0x7c5040); P.rect(X + dx - w, Y - 10, w * 2, 2, 0xc89058); P.ellipse(X + dx, Y - 10, w - 1, 5, (x, y) => (y > Y - 10 ? null : [0xfff0a0, 0xf4c050, 0xc88434][Math.floor(h2(x, y) * 3)])); }
      // in the water he is another man
      const k = clamp((v - 1.2) / 1.6, 0, 1); A.poor.mask.forEach((m, p) => { if (!m) return; const x = p % 60, y = Math.floor(p / 60), px = X - 30 + x + Math.round(Math.sin(y / 4 + t * 2) * 1), py = Y + 17 + (72 - y); if (k > bayer(px, py)) P.put(px, py, [A.poor.alb[p * 3] * 0.72, A.poor.alb[p * 3 + 1] * 0.86, A.poor.alb[p * 3 + 2] * 0.94]); });
    }
    if (n === 18 || n === 19) {
      const robe = n === 19 || v > 3, see = n === 19 || v > 4.6;
      cast.giver = { person: 'jesus', scale: 2, x: 206, y: rows(4, 206), dir: 1, hand: n === 18 ? [8, -15] : v > 1 ? [9, -17] : null };
      cast.rich = { person: 'lettersRich', scale: 2, x: X, y: Y, dir: -1, cloth: robe ? LIGHT : [0xb0a088, 0x84786c, 0x5c5450], pose: n === 19 && v > 1.4 ? 'kneel' : 'stand', look: see ? 'up' : 'down', hand: n === 18 && v > 3.6 && v < 5.4 ? [4, -25] : null, blink: !see };
      D.fire(P, t, 312, rows(4, 312), 9, 20, 1); f.light(312, 190, 80, 1, 1); P.rect(302, rows(4, 312) - 12, 21, 3, 0x5c4444); for (let i = 0; i < 7; i++) P.glow(304 + i * 3, rows(4, 312) - 14, [1, 0.86, 0.4], 1.1);
      f.light(220, 180, 90, 0.6, 1);
    }
    D.drawCast(f, s, A.mem, cast, { tests: 210, wait1: 170, rich: X, giver: 120 }, { fade: 0.8 });
  }

  // ---------------------------------------------------------------- behold, I stand at the door, and knock
  function paintDoor(k) {
    const L = k.layer(480, 270), room = k.layer(130, 172), lane = k.layer(130, 80), C = [0xc0c4dc, 0x8088b0, 0x545c8c, 0x384070, 0x262c54, 0x181c3c, 0x0e1028];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const inside = Math.abs(x - 300) < 62 && (y > 128 ? y < 230 : Math.hypot(x - 300, y - 130) < 62); if (inside) continue;
      if (x < 128 && y < 40 + x * 0.1 + 126 && x < 118) continue;                                  // the sky at the end of the lane
      const ring = Math.abs((y > 128 ? Math.abs(x - 300) : Math.hypot(x - 300, y - 130)) - 69) < 7 && y < 230;
      if (y >= 230 || x < 128) { const p = clamp((y - (x < 128 ? 166 : 230)) / 40, 0, 1.6); L.put(x, y, pick(C, 3.6 + stone(x / (1 + p * 0.4), y * 1.3, 30, 12, 101) - (y === 230 ? 1.5 : 0), x, y)); } else L.put(x, y, ring ? pick(C, 1.3 + h2(Math.floor(Math.atan2(y - 130, x - 300) * 5), y > 128 ? Math.floor(y / 16) : 0), x, y) : pick(C, 2.8 + (x - 128 < 4 ? -1.8 : 0) + clamp(Math.abs(x - 270) / 200, 0, 1) * 1.6 + stone(x, y, 34, 17, 102), x, y));
    }
    // ivy grown over the arch: it has not been opened for a long time
    for (let i = 0; i < 620; i++) { const a = -2.9 + h2(i, 103) * 1.7, r = 66 + h2(i, 104) * 26 + Math.sin(a * 6) * 8, x = 300 + Math.cos(a) * r, y = 130 + Math.sin(a) * r + (a < -2.4 ? h2(i, 105) * 70 : 0); L.ellipse(x, y, 2.4, 2, pick([0x88b088, 0x4c7c70, 0x2c5458, 0x1a3844], h2(i, 106) * 3.4, x, y)); }
    D.paintRange(lane, { ridge: (x) => 20 + Math.sin(x / 21) * 6 + x * 0.05, cols: [0x4c5c8c, 0x384674, 0x28345c, 0x1c2648], grain: 24, seed: 109 });
    for (let y = 0; y < 172; y++) for (let x = 0; x < 130; x++) room.put(x, y, y > 142 ? pick([0xf4c884, 0xc08858, 0x885448], 0.6 + (y - 142) / 14 + (x % 18 === 0 ? 0.8 : 0), x, y) : pick([0xf4c888, 0xd09860, 0xa06c4c, 0x6c4440, 0x4c3038], 0.7 + Math.hypot(x - 65, (y - 110) * 0.8) / 34 + stone(x, y, 28, 15, 107) * 0.6, x, y));
    const leaf = k.layer(125, 166); for (let y = 0; y < 166; y++) for (let x = 0; x < 125; x++) if (y > 62 || Math.hypot(x - 62, y - 63) < 62.5) leaf.put(x, y, pick([0xb08868, 0x7c5850, 0x543c48, 0x38283c, 0x22182c], 1.7 + (x % 15 === 0 ? 1.4 : x % 15 === 1 ? -0.5 : 0) + (y > 74 && y < 80 || y > 136 && y < 142 ? (y % 6 === 4 ? 1.6 : -0.6) : 0) + (vnoise(x / 3, y / 14, 108) - 0.5) * 1.2, x, y));
    return { L, room, leaf, lane };
  }
  function door(f, s, A, t, v, n) {
    const L = A.door, P = f.at(1), open = s.track('dOpen', n === 20 ? (v < 4.2 ? 0 : 1) : 1, 1.8), cast = {}, glow = s.track('dGlow', n === 21 ? 1.5 : 1, 2), supper = n > 20 || v > 7;
    f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 0.9);
    f.layer(L.lane, 1, { x: -6, y: 112 });
    if (open > 0.01) {
      f.layer(L.room, 1, { x: 235, y: 62 });
      if (n === 21) for (let y = 66; y < 206; y++) for (let x = 238; x < 362; x++) { const r = Math.hypot(x - 300, y - 176), a = Math.atan2(y - 176, x - 300); if (r > 26 && Math.sin(a * 16) > 0.1 && (1 - r / 130) * clamp(v - 0.4, 0, 1) > bayer(x, y)) P.glow(x, y, [1, 0.93, 0.62], 1); }
      if (supper) {
        const S = [[272, 1, 'jesus'], [330, -1, 'boaz']];
        for (const [x, d, who] of S) D.person(D.scaled(P, x, 220, 2), x, 220, { who, dir: d, pose: 'sit', turban: n > 20 ? CROWN : undefined, hand: Math.sin(t * 0.8 + x) > 0 ? [8, -12] : null, smile: true, blink: (t + x) % 4 < 0.12 });
        P.rect(286, 208, 30, 3, 0xd89c60); P.rect(289, 211, 3, 14, 0x885448); P.rect(310, 211, 3, 14, 0x885448); P.ellipse(296, 205, 6, 3, 0xf0b870); R.cup(P, 308, 207);
      }
      f.light(300, 176, 110, open * glow * 0.75, 1);
    }
    f.layer(L.L, 1);
    if (open < 0.98) { const w = Math.round(125 * (1 - open * 0.94)); for (let x = 0; x < w; x++) { const sx = Math.min(124, Math.floor(x / w * 125)); for (let y = 0; y < 166; y++) if (L.leaf.mask[y * 125 + sx]) { const i = (y * 125 + sx) * 3; P.put(238 + x, 66 + y, [L.leaf.alb[i], L.leaf.alb[i + 1], L.leaf.alb[i + 2]]); } } }
    // a line of lamplight under it, from inside
    for (let x = 240; x < 361; x++) if (open < 0.5) P.glow(x, 230, [1, 0.7, 0.36], 0.9);
    f.light(300, 240, 120, 0.25 + open * 0.8, 1);
    if (n === 20 && !supper) {
      const knock = v > 0.8 && v < 3.6 && Math.sin(v * 9) > 0;
      cast.stands = { person: 'jesus', scale: 2, x: v > 5.4 ? 288 : 218, y: 244, dir: 1, hand: v < 3.8 ? [knock ? 10 : 8, -20] : [7, -14], look: 'ahead' };
      if (v > 4.4) cast.opens = { person: 'boaz', scale: 2, x: 318, y: 236, dir: -1, smile: true, hand: [8, -15] };
    }
    if (n === 20) f.light(cast.stands ? cast.stands.x : 250, 210, 84, 0.9, 1);
    if (n === 22) [0, 1, 2, 3, 4, 5, 6].forEach((i) => { const x = [12, 28, 44, 60, 76, 92, 106][i], y = 140 + (i % 2) * 7 - (i % 3) * 2, k = clamp((v - 0.6 - i * 0.4) / 0.5, 0, 1); for (let a = -2; a <= 2; a++) { P.glow(x + a, y, [1, 0.86, 0.5], k * (1.2 - Math.abs(a) * 0.3)); P.glow(x, y + a, [1, 0.86, 0.5], k * (1.2 - Math.abs(a) * 0.3)); } });
    if (n === 22) D.drawCrowd(f, s, A.mem, 'hearL', 6, (i) => ({ scale: 2, x: v < 0.2 ? [-20, 500][i % 2] : [96, 408, 128, 436, 162, 384][i], y: [250, 252, 244, 246, 254, 258][i], dir: i % 2 ? -1 : 1 }));
    D.drawCast(f, s, A.mem, cast, { stands: 130, opens: 330 }, { fade: 0.7, walk: () => ({ pace: 52, max: 2 }) });
  }

  D.scene({
    id: 'letters',
    textArea: 'top',
    verses: {
      '2:1': 'Ephesus: a street of marble columns, going down to the harbour. A golden lamp burns in it, and seven stars stand over it.',
      '2:2': 'Men come to them calling themselves apostles. They are tried, found false, and turned away.',
      '2:3': 'All day they carry their loads up the street, and do not faint.',
      '2:4': 'The flame has sunk low. Two who stood together walk away from each other.',
      '2:5': 'The lampstand fades out of its place. A man comes back and kneels there, and it burns up again.',
      '2:6': 'A Nicolaitan holds out his cup; they turn their backs on it.',
      '2:7': 'At the end of the street the tree of life stands in the light, and those who overcame reach up into it.',
      '2:8': 'Smyrna: a black prison. The light goes out of the window, and comes again.',
      '2:9': 'They have nothing but one loaf, and they share it; and the poor place is full of gold.',
      '2:10': 'Soldiers bring two more down the stair. Ten days cross the floor, and are scored on the wall; and there are crowns.',
      '2:11': 'The door at the top of the stair stands open, and they go toward it.',
      '2:12': 'Pergamos: a steep city with a great altar on its height. A sword hangs in the red sky.',
      '2:13': 'Antipas stands in white on the altar stair, among the spears; and then there is only his light.',
      '2:14': 'Night. Tables are spread before the idol, and some of their own people look at the feast.',
      '2:15': 'One of them goes over to the fires.',
      '2:16': 'The sword again. The fires go out; the man comes back and kneels.',
      '2:17': 'Something white falls on the ground like dew. In a man’s hand a white stone shines, with a name cut in it.',
      '2:18': 'Thyatira: the dyers’ yard, scarlet and purple cloth hung up against a burning sun.',
      '2:19': 'They work, and wait on one another, and more of them come to help.',
      '2:20': 'The sun is dim. A woman crowned like a queen sits teaching, with an idol’s meat beside her.',
      '2:21': 'Time is given her: it goes round, light by light, and she does not stop.',
      '2:22': 'She lies on a bed, and those who followed her kneel round it.',
      '2:23': 'The light comes through every cloth at once, and all who stood hidden behind them are seen.',
      '2:24': 'To the rest: no other load. The porter puts his sack down, and they sit in the sun.',
      '2:25': 'A gust takes the great red cloth, and two of them hold on to it.',
      '2:26': 'The cloths are drawn up, the night is clear, and one who kept faith is given a rod of iron.',
      '2:27': 'He brings it down on a shelf of clay jars, and they fly to pieces.',
      '2:28': 'The morning star comes up over the yard.',
      '2:29': 'People come in from both sides to listen.',
      '3:1': 'Sardis: seven stars over a field of burial mounds. On the wall the watchmen are asleep.',
      '3:2': 'One lamp is nearly out. A woman bends over it, and it burns; the watchmen lift their heads.',
      '3:3': 'They sleep again, and a thief goes by behind them.',
      '3:4': 'A few in white walk up over the greatest of the mounds.',
      '3:5': 'A book opens in the sky above them, with their names in it.',
      '3:6': 'The watchmen get up, take their spears, and listen.',
      '3:7': 'Philadelphia: a wall with a door as high as a tower. He puts a key to it, and it opens.',
      '3:8': 'Beyond it a green country lies in the sun. A few people come and stand on the sill.',
      '3:9': 'Those who despised them come from both sides, and kneel.',
      '3:10': 'The world darkens; round the few at the door the light stays.',
      '3:11': 'Each of them has a crown, and puts up a hand to hold it.',
      '3:12': 'One who overcame goes in and becomes a pillar, white and written on; and a city of gold comes down behind him.',
      '3:13': 'They stand in the doorway in white, and one after another lift their hands.',
      '3:14': 'Laodicea: white terraces under a blue sky, with water lying in every one.',
      '3:15': 'The water smokes as it comes from the hill. A man puts down his hand: it is neither hot nor cold.',
      '3:16': 'He spits it out; and the grey water goes over the edge.',
      '3:17': 'A rich man stands crowned among his chests. In the water under him is a beggar.',
      '3:18': 'Gold is tried in a fire. He is given white clothes, and salve for his eyes, and he sees.',
      '3:19': 'He kneels; a hand is held out to him.',
      '3:20': 'Night, and a shut door with ivy on it. Jesus stands outside and knocks. It opens, and he goes in to supper.',
      '3:21': 'They sit together, both crowned, with light standing round them like a throne.',
      '3:22': 'Out over the dark land seven lights are burning, and people come to the door to hear.',
    },
    setup(k) {
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 111, [0xffffff, 0xf8f8f4, 0xdce4ec, 0xb8ccdc], 0.4);
      const poor = k.layer(60, 74); D.person(D.scaled(poor, 30, 72, 2), 30, 72, { who: 'lettersRich', cloth: [0x90806c, 0x685c54, 0x443c40], dir: -1, look: 'down', old: true });
      return { mem: {}, street: paintStreet(k), cell: paintCell(k), altar: paintAltar(k), cloths: paintDyers(k), mounds: paintMounds(k), gate: paintGate(k), pools: paintPools(k), door: paintDoor(k), cloud, poor, stars: D.makeStars(150, 520, 150) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, [ch, n] = s.cur.split(':').map(Number), at = ch * 100 + n;
      const where = PLACES.filter(([r]) => { const [c, q] = r.split(':').map(Number); return c * 100 + q <= at; }).pop()[1];
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, SKY[s.cur] || BASE[where], HORIZON[where], 2);
      f.haze = 0.08; f.wash = 0.5;
      ({ street, cell, altar, cloths, mounds, gate, pools, door })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, n = A.n;
      if (A.where === 'cell') { const [X, day] = A.shaft; for (let y = 62; y < 244; y++) { const u = (y - 62) / 182, cx = lerp(112, X, u), w = 12 + u * 50; for (let x = Math.floor(cx - w); x <= cx + w; x++) if ((1 - Math.abs(x - cx) / w) ** 0.6 * day * (0.62 - u * 0.12) > bayer(x, y)) f.add(x, y, 0.2, 0.165, 0.1); } }
      if (A.where === 'altar' && A.smoke > 0.05) { D.rise(f, t, 246, 44, 7, 1.2, 70, 0x50303c); }
      if (A.where === 'altar' && n === 13) D.shaft(f, t, 246, 96, clamp(v - 2.6, 0, 1), { spread: 12, lean: 20, color: 0xfff0d0 });
      if (A.where === 'gate') { const k = A.gateLight; for (let y = DFOOT; y < 270; y++) { const p = (y - DFOOT) / 44, w = 56 + p * 60; for (let x = Math.floor(240 - w); x <= 240 + w; x++) if (k * 0.85 > bayer(x, y)) f.add(x, y, 0.2, 0.18, 0.11); } if (n === 10) for (let i = 0; i < 140; i++) { const x = D.mod(h2(i, 112) * 520 - t * 190, 520) - 20, y = D.mod(h2(i, 113) * 270 + t * 60, 270); if (Math.abs(x - 240) > 76) for (let q = 0; q < 6; q++) f.blend(x + q, y - q * 0.3, 0x8c8090, 0.5); } }
      if (A.where === 'mounds') { D.haze(f, t, 150, 206, 0x9cc4b0, 0.34, 7); for (let i = 0; i < 26; i++) { const x = D.mod(h2(i, 117) * 480 + t * 5, 480), y = 150 + h2(i, 118) * 40 + Math.sin(t + i) * 4; f.add(x, y, 0.16, 0.24, 0.2); } }
      if (A.where === 'door') for (let i = 0; i < 60; i++) { const u = D.mod(h2(i, 119) + t * 0.04, 1), x = 242 + h2(i, 120) * 116 + Math.sin(t * 0.6 + i) * 5, y = 232 - u * 130; if (n > 20 || v > 5) f.add(x, y, 0.4, 0.3, 0.14); f.blend(236 - (i % 12) * 2 + Math.sin(t * 1.3 + i) * 2, 170 + (i * 7) % 40, 0x4c7c70, i % 3 ? 0 : 0.8); }
      if (A.where === 'pools') for (let i = 0; i < 16; i++) { const u = D.mod(h2(i, 114) + t * 0.12, 1), x = h2(i, 115) * 460 + 10, q = Math.floor(h2(i, 116) * 4); f.puff(x + u * 14, 110 + q * 27 + 16 - u * 34, 5 + u * 11, A.hot * 0.7 * Math.sin(u * 3.14), 0xffffff); }
    },
  });
})(globalThis.Diorama);
