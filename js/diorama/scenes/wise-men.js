// Matthew 2: the wise men, the star over Bethlehem, the flight into Egypt, and Nazareth.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (n) => (n <= 8 || n === 16 ? 'court' : n <= 14 || n === 17 || n === 18 ? 'bethlehem' : n <= 20 ? 'egypt' : 'galilee');
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.7), 0, cols.length - 1)];
  const ease = (u) => { const k = clamp(u, 0, 1); return k * k * (3 - 2 * k); };

  const SKIES = {
    gold: { cols: [0x4c84bc, 0x88b0c8, 0xd0ccb4, 0xf4d49c, 0xfce4a8], amb: [1, 0.95, 0.86] },
    uneasy: { cols: [0x444c7c, 0x74688c, 0xb08488, 0xdc9878, 0xf0b47c], amb: [0.84, 0.74, 0.76] },
    secret: { cols: [0x141838, 0x202850, 0x343c70, 0x54548c, 0x886c94], amb: [0.52, 0.5, 0.7] },
    wrath: { cols: [0x1c1028, 0x401c38, 0x702c3c, 0xb04c3c, 0xe48444], amb: [0.66, 0.48, 0.52] },
    star: { cols: [0x101444, 0x1c2668, 0x304494, 0x6070b4, 0xb098bc], amb: [0.58, 0.62, 0.88] },
    flight: { cols: [0x0c1034, 0x141c50, 0x243470, 0x405088, 0x74709c], amb: [0.48, 0.52, 0.78] },
    mourning: { cols: [0x505468, 0x6c6c80, 0x8c8894, 0xaca0a4, 0xc4b4b0], amb: [0.7, 0.7, 0.78] },
    nile: { cols: [0x3488b8, 0x74b8c8, 0xb8d8c4, 0xf4e0a8, 0xfccc80], amb: [1, 0.95, 0.84] },
    nileNight: { cols: [0x181c4c, 0x2c306c, 0x504884, 0x8c608c, 0xd08c84], amb: [0.6, 0.56, 0.78] },
    home: { cols: [0x44508c, 0x8470a4, 0xcc849c, 0xf4a880, 0xfcd088], amb: [0.96, 0.84, 0.8] },
    fear: { cols: [0x282c54, 0x484470, 0x785c80, 0xb87878, 0xe4a078], amb: [0.74, 0.64, 0.74] },
    morning: { cols: [0x4484c4, 0x7cb0dc, 0xb4d8e8, 0xe8ecd4, 0xfce8b4], amb: [1, 0.98, 0.92] },
  };
  const SKY_OF = {
    1: 'gold', 2: 'gold', 3: 'uneasy', 4: 'uneasy', 5: 'uneasy', 6: 'gold', 7: 'secret', 8: 'secret', 9: 'star', 10: 'star', 11: 'star', 12: 'flight',
    13: 'flight', 14: 'flight', 15: 'nile', 16: 'wrath', 17: 'mourning', 18: 'mourning', 19: 'nileNight', 20: 'nileNight', 21: 'home', 22: 'fear', 23: 'morning',
  };
  const HORIZON = { court: 150, bethlehem: 180, egypt: 142, galilee: 160 };

  const HONEY = [0xf4e4c0, 0xdcc498, 0xbc9c78, 0x94745c], WHITE = [0xfcf4e4, 0xe8dcc8, 0xc8b8a8, 0x9c8c88];
  const GRASS = [0xd8dc98, 0xb0bc6c, 0x8ca454, 0x6c8848, 0x506c3c], OLIVE = [0xc4ccac, 0xa0ac8c, 0x7c8c70, 0x607058, 0x485444];
  const FLOWERS = [['grass', 12, [0xe4e8a8, 0xa0b064, 0x587040]], ['stone', 3, [0xf4ecdc, 0xb8ae9c, 0x78706a]], ['grass', 2.6, [0xf0a890, 0xd0605c, 0x8c4444]]];
  const CROWN = [0xf4d070, 0xc89038], ANGEL = [0xffffff, 0xfcf0cc, 0xe0c48c];

  const robed = (base, cloth) => ({ ...D.PEOPLE[base], cloth });
  D.PEOPLE.herod = robed('lot', [0xfcecc0, 0xe4b860, 0xa87434]);
  D.PEOPLE.magus1 = robed('noah', [0x4cb4a8, 0x2c8484, 0x1c5860]);
  D.PEOPLE.magus2 = robed('lot', [0xe06c50, 0xb04440, 0x742c38]);
  D.PEOPLE.magus3 = robed('boaz', [0xf4c860, 0xd09438, 0x906028]);
  const TURBANS = { magus1: [0xf8e8c0, 0xd0b080], magus2: [0xf4d070, 0xc89038], magus3: [0x8c70c0, 0x5c4890] };

  // ---- Herod's palace: rows and columns shared by the paint and the people
  const COLUMNS = [30, 168, 306, 444], FLOOR = 183, STAND = 274, DAIS = [334, 474, 218];

  function paintCourt(k) {
    const L = k.layer(560, 270), OFF = 40;
    const MARBLE = [0xf8e8cc, 0xe4c8a4, 0xc8a084, 0xa07868], ROSE = [0xd48c70, 0xb4685c, 0x8c4c4c, 0x683840];
    for (let y = FLOOR; y < 270; y++) {
      for (let x = 0; x < 560; x++) {
        const across = ((x - OFF - 240) / (y - 130)) * 3.4, along = 1400 / (y - 130);
        const dark = (Math.floor(across) + Math.floor(along)) % 2 === 0;
        const seam = across - Math.floor(across) < 0.03 || along - Math.floor(along) < 0.05;
        const vein = (vnoise(x / 12, y / 4, 11) - 0.5) * 1.4;
        L.put(x, y, pick(dark ? ROSE : MARBLE, 0.5 + vein + (seam ? 1 : 0) + (y < FLOOR + 5 ? 0.8 : 0), x, y));
      }
    }
    for (let y = 162; y < FLOOR + 2; y++) {                            // the balustrade, open between its posts
      for (let x = 0; x < 560; x++) {
        const rail = y < 167 || y > 179, u = x % 10;
        if (rail || u < 5) L.put(x, y, pick(WHITE, y === 162 ? 0 : rail ? 1 + (y === 166 ? 1 : 0) : 0.6 + u * 0.5, x, y));
      }
    }
    const PURPLE = [0xa86cb4, 0x7c4890, 0x583070, 0x3c2050];
    const [from, to] = [COLUMNS[2] + OFF, COLUMNS[3] + OFF];
    for (let x = from; x < to; x++) {                                  // the hanging behind the king
      const fold = Math.sin(x * 0.42 + Math.sin(x / 17) * 2), hem = 188 + Math.round(fold * 2);
      for (let y = 28; y < hem; y++) {
        const gold = y > hem - 7 && y < hem - 3;
        L.put(x, y, pick(gold ? [0xf8dc88, 0xe0b050, 0xb07c38, 0x7c5030] : PURPLE, 1.3 - fold * 1.1 + (y < 50 ? 0.8 : 0), x, y));
      }
    }
    for (let step = 0; step < 2; step++) {                             // the king's dais
      const top = DAIS[2] - step * 9, x0 = DAIS[0] + OFF + step * 16;
      for (let y = top - 6; y < top + 12; y++) {
        for (let x = x0; x < 560; x++) L.put(x, y, pick(WHITE, y < top - 3 ? 0.2 : y < top - 2 ? 2 : 1.3 + vnoise(x / 9, y / 4, 13), x, y));
      }
    }
    for (const c of COLUMNS) {
      for (let y = 26; y < 196; y++) {
        const capital = y < 42, base = y > 186, half = capital ? 24 - Math.floor((y - 26) / 2) : base ? 19 + Math.floor((y - 187) / 4) : 15 + (y > 100 ? 1 : 0);
        for (let dx = -half; dx <= half; dx++) {
          const u = (dx + half) / (half * 2), flute = !capital && !base && (dx + 60) % 5 === 0 ? 0.9 : 0;
          const leaf = capital && (dx + 60 + (y > 33 ? 3 : 0)) % 6 === 0 ? 1 : 0;
          const ring = y === 42 || y === 186 || y === 134 || y === 191 ? 1 : 0;
          const cols = y > 134 && y < 186 ? [0xe08c68, 0xb85c4c, 0x8c4040, 0x602c38] : capital ? [0xfce49c, 0xe4b860, 0xb8843c, 0x805030] : WHITE;
          L.put(c + OFF + dx, y, Math.abs(dx) === half ? cols[3] : pick(cols, u * 2.3 + flute + leaf + ring - 0.1, c + dx, y));
        }
      }
    }
    for (let y = 0; y < 30; y++) {                                     // the cedar beam and its gold band
      for (let x = 0; x < 560; x++) {
        const coffer = x % 34 < 3 || y % 13 === 12;
        const wood = pick([0x80583c, 0x644234, 0x48302c, 0x342428], 1.2 + (vnoise(x / 14, y / 2, 14) - 0.5) * 1.6 + (coffer ? -1 : 0.5), x, y);
        L.put(x, y, y < 24 ? wood : pick([0xfce49c, 0xe4b454, 0xb47c38, 0x7c5030], (y - 24) * 0.5 + (x % 8 < 2 ? 1 : 0), x, y));
      }
    }
    for (let y = 172; y < 212; y++) for (let dx = -1; dx <= 1; dx++) L.put(STAND + OFF + dx, y, [0xffd08a, 0xd8944e, 0x784430][dx + 1]);
    L.rect(STAND + OFF - 8, 210, 17, 3, 0xa8663a);
    L.rect(STAND + OFF - 7, 168, 15, 4, (x, y) => (y === 168 ? 0xffd08a : 0xa8663a));
    return L;
  }

  function paintJerusalem(k) {
    const L = k.layer(420, 100);
    D.paintTown(L, { rise: (x) => 20 + 12 * Math.sin(x / 60), rows: 4, seed: 21, cols: WHITE, haze: 0.3, x0: 4, x1: 390, lit: 0.12 });
    const x0 = 210, base = 72;                                         // the temple on its platform, white and gold
    for (let y = base; y < 92; y++) for (let x = x0 - 32; x < x0 + 84; x++) L.put(x, y, pick(WHITE, 0.6 + (y % 5 === 4 ? 1 : 0) + ((x + (y % 10 < 5 ? 5 : 0)) % 11 === 0 ? 0.8 : 0), x, y));
    for (let y = 14; y < base; y++) {
      for (let x = x0; x < x0 + 50; x++) {
        const u = x - x0, gold = y < 20 || y === 26 || u < 2 || u > 47, post = [8, 9, 14, 15, 34, 35, 40, 41].includes(u) && y > 28;
        const door = u > 18 && u < 31 && y > 38;
        if (y === 14 && u % 4 > 1) continue;
        L.put(x, y, door ? (u < 20 || u > 29 || y < 41 ? 0xe4b454 : 0x4c2c40) : gold ? (y < 16 ? 0xfcecac : 0xe4b454) : pick(WHITE, post ? 1.8 : 0.3 + u / 60, x, y));
      }
    }
    return L;
  }

  function court(f, s, A, t, v, n) {
    f.camera(0);
    const night = n === 7 || n === 8 || n === 16, omen = s.track('omen', n === 2 && v > 1 ? 1 : n === 3 ? 0.5 : n === 7 || n === 8 ? 0.8 : 0, 1.6);
    if (night) D.overcast(f);
    else D.shine(f, 74, 118, { r: 10, halo: 120 });
    D.drawStars(f, t, A.stars, s.track('courtStars', n === 7 || n === 8 ? 0.8 : 0, 2));
    f.layer(A.olivet, 1, { x: -40, y: 88 });
    const south = s.track('south', n === 6 ? 1 : n === 5 && v > 2.5 ? 0.4 : 0, 2);
    const P = f.at(1);
    f.layer(A.jerusalem, 1, { x: 34, y: 82 });
    if (omen > 0.05) drawStar(f, t, 112, 82, omen * 0.7, 5);
    if (south > 0) f.light(100, 128, 64, south, 1);
    f.layer(A.court, 1, { x: -40 });
    const flame = s.track('flame', night ? 1 : n >= 3 && n <= 5 ? 0.5 : 0.25, 1.6);
    D.fire(P.as('fire'), t, STAND, 169, 9, 8 + flame * 9, 1);
    f.light(STAND, 164, 130, flame * (n === 16 ? 1.1 : 0.85) + Math.sin(t * 7) * 0.03, 1);
    if (night) f.light(150, 210, 90, 0.4, 1);

    const magus = (person, x, y, more) => ({ person, x, y, scale: 2, dir: 1, turban: TURBANS[person], ...more });
    const talk = n === 2 && v > 0.8, away = n === 8 && v > 4;
    const xs = n === 1 ? (v > 0.4 ? [146, 100, 62] : [92, 62, 40]) : n <= 3 ? [160, 108, 66] : n <= 6 ? [118, 80, 44] : away ? [96, 62, 34] : [176, 128, 84];
    const magi = n <= 8 && {
      magus1: magus('magus1', xs[0], 236, { hand: talk ? [8, -20] : n === 8 && v > 2.6 ? [4, -15] : n === 7 && v > 2.4 ? [7, -15] : null, look: talk ? 'up' : n === 8 && v > 2.6 ? 'down' : 'ahead', hold: n === 1 ? 'staff' : undefined, dir: talk && v < 4 ? -1 : 1 }),
      magus2: magus('magus2', xs[1], 248, { look: n === 2 && v > 2 ? 'up' : 'ahead', hand: n === 1 && v > 3 ? [4, -15] : null }),
      magus3: magus('magus3', xs[2], 232, { look: n === 2 && v > 2.6 ? 'up' : 'ahead', dir: n === 3 && v > 2 ? -1 : 1 }),
    };
    const close = n === 7 || n === 8;
    const herodX = close ? (n === 7 && v < 0.6 ? 392 : 232) : n === 16 ? (Math.floor(v / 2.6) % 2 ? 336 : 304) : n === 3 && v > 1 ? 362 : 392;
    const herod = {
      x: herodX, y: Math.round(s.track('herodRow', herodX > 340 ? 204 : 238, 1.6)), scale: 2, dir: -1, turban: CROWN,
      look: n === 3 && v > 2 ? 'down' : 'ahead',
      hand: n === 3 && v > 1.5 ? [4, -15] : n === 4 && v > 1.5 || n === 7 && v > 3 ? [7, -13] : n === 8 && v > 0.8 && v < 5 ? [8, -18] : n === 16 && v > 0.8 ? [8, v % 1.4 < 0.7 ? -20 : -12] : null,
    };
    const PRIEST = [0xfcf8ec, 0xe4dcc8, 0xb4aa98], priests = n >= 4 && n <= 6;
    const priest = (person, x, y, more) => ({ person, x: n === 4 && v < 0.5 ? x - 30 : x, y, scale: 2, dir: 1, cloth: PRIEST, turban: [0xf4ecd8, 0xc8bca8], ...more });
    const scroll = (Q, x, y, dir) => {
      Q.rect(x + (dir > 0 ? 0 : -8), y - 3, 9, 6, 0xf8e8c0);
      Q.rect(x + (dir > 0 ? 0 : -8), y - 1, 9, 1, 0xa88458);
      for (const end of [-1, 9]) Q.rect(x + (dir > 0 ? end : -end), y - 4, 1, 8, 0x80583c);
    };
    const soldier = (i, x, y) => ({ person: 'taskmaster', x: v > 2 + i * 0.4 ? x - 70 : x, y, scale: 2, dir: v > 2 ? -1 : 1, cloth: [0xb8545c, 0x8c3444, 0x5c2434], turban: [0xffd08a, 0xa8663a], hold: 'staff' });
    D.drawCast(f, s, A.mem, {
      ...magi,
      herod: n < 9 && herod, herodWrath: n === 16 && { person: 'herod', ...herod },
      priest1: priests && priest('eleazar', 246, 246, { held: n >= 5 ? scroll : null, look: n >= 5 && v < 3 ? 'down' : 'ahead', dir: n === 6 && v > 2 ? -1 : 1 }),
      priest2: priests && priest('aaron', 200, 230, { hand: n === 5 && v > 1.6 || n === 6 ? [8, -18] : null, dir: n === 4 ? 1 : -1 }),
      priest3: priests && priest('eli', 292, 256, { cloth: [0x9cb4d0, 0x6c88b0, 0x485c80], look: n === 6 && v > 1 ? 'up' : 'ahead', dir: n === 4 ? 1 : -1, hand: n === 4 && v > 2.4 ? [4, -15] : null }),
      soldier1: n === 16 && soldier(0, 118, 234), soldier2: n === 16 && soldier(1, 162, 250), soldier3: n === 16 && soldier(2, 206, 230),
    }, { magus1: 92, magus2: 62, magus3: 40, herod: 392, herodWrath: 304, priest1: 216, priest2: 170, priest3: 262, soldier1: 118, soldier2: 162, soldier3: 206 },
    { walk: () => ({ pace: 44, max: 4 }), wind: 0.3 });
    const courtier = (i) => (n <= 6 ? { x: [432, 456][i], y: [226, 236][i], scale: 2, who: ['joseph', 'jonathan'][i], ...D.idle(t, i, i ? -1 : 1), dir: n === 3 && v > 1 ? (i ? -1 : 1) : -1 } : null);
    D.drawCrowd(f, s, A.mem, 'courtier', 2, courtier);
  }

  // ---- Bethlehem: a terraced hillside, and a house open toward us
  const slope = (x) => 196 - 62 * ease((x - 60) / 330) + Math.sin(x / 31) * 2;
  const lane = (x) => Math.round(244 - 30 * ease((x - 40) / 190));
  const HOUSE = { x: 230, w: 144, roof: 150, floor: 214 };
  const STAR = [302, 92];

  function paintOpenHouse(k) {
    const { w } = HOUSE, h = HOUSE.floor - HOUSE.roof, L = k.layer(w + 14, h + 8);
    const PLASTER = [0xecc890, 0xd0a470, 0xac7c58, 0x805848];
    for (let y = 0; y < h + 8; y++) {
      for (let x = 0; x < w; x++) {
        const roof = y < 9, wall = x > w - 9 || x < 8 && y < 26, floor = y > h - 5;
        const course = Math.floor(y / 6), joint = y % 6 === 5 || (x + (course % 2) * 6) % 12 === 0;
        let c = pick(PLASTER, 0.8 + (vnoise(x / 15, y / 9, 31) - 0.5) * 1.4 + (y < 16 ? 1.4 : 0) + Math.abs(x - 78) / 90, x, y);
        if (roof || wall) c = y === 0 ? 0xfcf0d0 : pick(HONEY, 0.7 + (joint ? 1 : 0) + (y > 6 && roof ? 1.2 : 0) + vnoise(x / 7, y / 4, 32) * 0.6, x, y);
        if (floor) c = pick([0xd8b484, 0xb48c68, 0x907054, 0x6c5444], 0.5 + (y - h + 5) * 0.2 + vnoise(x / 8, y / 2, 33), x, y);
        L.put(x, y, c);
      }
      for (let x = 0; x < 12; x++) if (y > x * 0.3) L.put(w + x, y, pick(HONEY, 2.5 + (y % 6 === 5 ? 0.6 : 0), x, y));
    }
    for (let x = 6; x < w - 8; x += 13) L.rect(x, 9, 4, 3, (px, y) => (y === 9 ? 0x80583c : 0x5e4030));
    L.rect(0, 24, 9, 3, 0x80583c);
    L.rect(66, 27, 9, 9, (x, y) => (y < 29 || x === 66 ? 0x805848 : 0x5e4030));
    L.rect(68, 33, 5, 2, 0xd88a60);
    for (let y = 18; y < 50; y++) for (const x of [119, 127]) L.put(x, y, 0x5e4030);
    for (let y = 22; y < 50; y += 6) L.rect(119, y, 9, 1, 0x80583c);
    D.paintJar(L, 128, h - 4, 15);
    return L;
  }

  function paintBethlehem(k) {
    const far = k.layer(560, 110), land = k.layer(560, 270);
    D.paintRange(far, { ridge: D.ridge(41, 50, 30, 100, 0.4), cols: [0xacb8dc, 0x8c9cc8, 0x7484b4, 0x60709c], foot: 0xc0b8d0, grain: 24, light: 1, seed: 41 });
    const village = (lit) => {
      const L = k.layer(560, 180);
      for (let i = 0; i < 9; i++) {
        const x = [232, 262, 296, 322, 352, 380, 410, 440, 466][i], w = 22 + Math.floor(h2(i, 42) * 12), h = 20 + Math.floor(h2(i, 43) * 14);
        D.paintHouse(L, x + 40, Math.round(slope(x + w / 2)) + 8, { w, h, cols: HONEY, windows: [[5, 8]], side: 5, lit: lit && i % 3 !== 1, seed: 44 + i });
      }
      return L;
    };
    D.paintLand(land, {
      top: 0, line: (x) => slope(x - 40), seed: 45, cols: [0xccd090, 0xa8b068, 0x889858, 0x6c8050, 0x506440], marks: FLOWERS,
      over: (x, y, p) => {
        const wx = x - 40, down = y - slope(wx), wall = [12, 27, 45].find((d) => Math.abs(down - d - vnoise(wx / 20, d, 46) * 4) < 2);
        const road = D.trail(x, y, lane(wx) + 3, 6 + p * 4, [0xf4e0b8, 0xd4b890], 47);
        if (road !== null) return road;
        if (wall && y < lane(wx) - 9) return (wx + wall) % 6 === 0 ? 0x78706a : bayer(wx, y) > 0.5 ? 0xe0d4bc : 0xb8ac98;
        return null;
      },
    });
    return { bfar: far, lit: village(true), unlit: village(false), bland: land, openHouse: paintOpenHouse(k), tree: D.paintPlant(k, 'oak', 48, 1.3, OLIVE), olives: [49, 50].map((seed) => D.paintPlant(k, 'oak', seed, 0.5, OLIVE)) };
  }

  function drawStar(f, t, x, y, k, reach) {
    const P = f.at(0).as('star'), long = Math.round(reach + Math.sin(t * 2.3) * 1.5);
    for (let d = -long; d <= long; d++) {
      const a = (1 - Math.abs(d) / (long + 1)) * k * 1.3;
      P.glow(x + d, y, [1, 0.95, 0.75], a);
      P.glow(x, y + d, [1, 0.95, 0.75], a);
      if (Math.abs(d) < long / 2) for (const e of [-d, d]) P.glow(x + d, y + e, [1, 0.88, 0.6], a * 0.8);
    }
    P.ellipse(x, y, 2, 2, 0xffffff);
    P.glow(x, y, [1, 1, 0.95], 1.6 * k);
  }

  const gold = (Q, x, y) => {
    Q.rect(x - 3, y - 4, 8, 5, (px, py) => (py === y - 4 ? 0xfce49c : py === y - 2 ? 0x7c5030 : 0xe4b454));
    Q.glow(x, y - 5, [1, 0.86, 0.4], 0.9);
  };
  const incense = (Q, x, y) => D.drawVessel(Q, x + 1, y, 4, 1);
  const myrrh = (Q, x, y) => {
    Q.rect(x - 1, y - 6, 4, 7, 0xf0f0ec);
    Q.rect(x, y - 8, 2, 2, 0x5c88a0);
  };

  function bethlehem(f, s, A, t, v, n) {
    f.camera(0);
    const mourning = n >= 17, dream = s.track('dream', n === 13 && v > 0.8 ? 1 : 0, 1.8);
    D.overcast(f);
    D.drawStars(f, t, A.stars, s.track('hillStars', mourning ? 0 : 1, 2));
    const [sx, sy] = s.track('starAt', n === 9 && v < 1 ? [150, 66] : STAR, 5);
    const shine = (A.shine = s.track('starShine', n <= 11 ? 1 : n === 12 ? 0.35 : 0, 2.5));
    if (shine > 0.03) drawStar(f, t, Math.round(sx), Math.round(sy), shine, 11);
    A.starX = sx;
    f.layer(A.bfar, 1, { x: -40, y: 98 });
    f.layer(A.unlit, 1, { x: -40 });
    const lamps = s.track('lamps', mourning ? 0 : 1, 1);
    if (lamps > 0) f.layer(A.lit, 1, { x: -40, reveal: lamps });
    f.layer(A.bland, 1, { x: -40 });
    D.place(f, A.olives[0], 186, 196);
    D.place(f, A.olives[1], 428, 192);
    D.place(f, A.tree, 66, 212);
    const P = f.at(1);
    f.layer(A.openHouse, 1, { x: HOUSE.x, y: HOUSE.roof });
    const lamp = s.track('lamp', mourning ? 0 : n === 14 && v > 2 ? 0.15 : n >= 12 ? 0.6 : 1, 1.6);
    if (lamp > 0.05) {
      P.glow(HOUSE.x + 71, HOUSE.roof + 31, [1, 0.8, 0.4], 1.3 * lamp);
      P.glow(HOUSE.x + 71, HOUSE.roof + 30, [1, 0.9, 0.6], 1.3 * lamp);
      f.light(HOUSE.x + 72, HOUSE.roof + 38, 84, lamp + Math.sin(t * 6) * 0.04, 1);
    }
    if (shine > 0.03) f.light(sx, 130, 120, shine * 0.6, 1);
    f.light(150, 226, 90, s.track('laneLight', mourning ? 0.1 : n <= 12 ? 0.55 : n === 14 ? 0.6 : 0.2, 2), 1);
    if (dream > 0) f.light(298, 194, 70, dream, 1);
    D.windGrass(P, t, [0, 480, 204, 268], [0xe4e8a8, 0x90a45c], { count: 120, seed: 51, on: (x, y) => Math.abs(y - lane(x) - 3) > 11 && (x < 226 || y > 224) });

    // the camels wait below the house, then carry them away
    const camels = s.track('camels', n >= 9 && n <= 12 ? 1 : 0, 1.6), leaving = n === 12 && v > 3;
    for (const i of [0, 1]) {
      const goal = n === 9 ? (v > 0.5 ? [98, 42][i] : [66, 34][i]) : leaving ? [70, 34][i] : [98, 42][i];
      const step = D.walk(s, A.mem, `camel${i}`, goal, { pace: 14, max: 5 });
      const pose = step.walking ? 'walk' : n === 11 || n === 12 && !leaving ? 'kneel' : 'stand';
      if (camels > 0.01) D.camel(f.at(1, { reveal: camels }), Math.round(step.x), 252 + i * 9, { dir: leaving ? -1 : 1, pose, frame: t * 3, load: i + 1, t });
    }
    const gifts = [gold, incense, myrrh], magi = {};
    for (const i of [0, 1, 2]) {
      const person = `magus${i + 1}`, inside = n === 11 && v > 0.7;
      const x = n === 9 ? (v > 0.5 ? [206, 182, 158] : [160, 138, 116])[i] : n === 10 ? [218, 192, 164][i] : n === 11 ? (inside ? [312, 286, 260] : [218, 192, 164])[i] : leaving ? [116, 140, 164][i] : [214, 182, 150][i];
      const rejoice = n === 10 && v > 0.8 + i * 0.6;
      if (n >= 9 && n <= 12) {
        magi[`b${person}`] = {
          person, x, dir: leaving ? -1 : 1, turban: TURBANS[person], smile: n >= 10,
          pose: inside ? 'kneel' : n === 12 && !leaving ? 'lie' : rejoice && v % 3 < 1.7 ? 'raise' : 'stand',
          look: n <= 10 ? 'up' : n === 11 && v > 5 ? 'down' : 'ahead', held: inside ? gifts[i] : null, hold: n === 9 && i === 0 || leaving ? 'staff' : undefined,
        };
      }
    }
    const asleep = n === 13, go = n === 14 && v > 1.2, house = n >= 9 && n <= 14;
    D.drawCast(f, s, A.mem, {
      ...magi,
      maryB: house && { person: 'mary', x: go ? 148 : 340, dir: -1, pose: n === 14 ? 'stand' : 'sit', hold: 'baby', look: n === 13 ? 'down' : 'ahead', smile: n === 11 },
      josephB: house && { person: 'nazjoseph', x: go ? 116 : n >= 13 ? 270 : 357, dir: n === 14 && !go ? 1 : -1, pose: asleep ? 'lie' : 'stand', hold: n === 14 ? 'sack' : undefined, hand: n === 11 && v > 3 ? [4, -15] : null },
      angelB: n === 13 && v > 0.8 && { person: 'angel', x: 304, dir: -1, cloth: ANGEL, hand: v > 3 ? [8, -18] : [6, -13], fade: 1.8 },
      jeremiah: mourning && { person: 'eli', x: n === 17 && v > 0.6 ? 146 : 122, dir: 1, cloth: [0xf0e4cc, 0xc8b498, 0x8c7864], hold: 'staff', look: v > 3 || n === 18 ? 'down' : 'ahead' },
    }, { bmagus1: 160, bmagus2: 138, bmagus3: 116, maryB: 340, josephB: 357, angelB: 304, jeremiah: 122 },
    { feet: lane, walk: (key) => ({ pace: key.startsWith('b') ? 30 : 40, max: 5 }), wind: 0.4 });

    const women = ['hannah', 'ruth', 'naomi', 'leah', 'rachel'];
    D.drawCrowd(f, s, A.mem, 'mourner', 11, (i) => {
      if (!mourning) return null;
      const [cx, cy] = [[214, 238], [300, 246], [410, 236]][i % 3], father = i % 4 === 3, down = n === 18 && v > 1 + (i % 5) * 0.4;
      const x = Math.round(cx + (h2(i, 52) - 0.5) * 54 + (n === 17 ? (i % 2 ? 22 : -14) : 0)), y = Math.round(cy + (h2(i, 53) - 0.4) * 22);
      const bow = Math.round(Math.sin(t * 1.4 + i) * 1.5);
      return {
        x, y, scale: 1, who: father ? ['lot', 'boaz'][i % 2] : women[i % 5], dir: x < cx ? 1 : -1, look: 'down', cloth: father ? [0xa09088, 0x786a68, 0x544850] : i % 3 ? [0x9088a0, 0x686080, 0x484058] : [0xc8a898, 0x9c7c74, 0x6c5454],
        pose: down && !father ? 'kneel' : 'stand', hand: down ? [4, -14 + bow] : null,
      };
    }, { dur: 2 });
  }

  // ---- Egypt: the Nile, with the pyramids beyond it
  const bank = (x) => 198 + Math.sin(x / 52) * 4 - 6 * ease((140 - x) / 100);

  function paintEgypt(k) {
    const desert = k.layer(560, 90), river = k.layer(560, 70), land = k.layer(560, 270);
    const SAND = [0xfce0a8, 0xecc488, 0xd0a070, 0xb08060];
    D.paintRange(desert, { ridge: D.ridge(61, 64, 10, 150, 0.3), cols: SAND, foot: 0xf0d8a4, grain: 28, light: -1, seed: 61 });
    for (const [cx, half, tall] of [[356, 62, 54], [270, 52, 46], [208, 24, 20]]) {
      for (let j = 0; j < tall; j++) {
        const reach = (half * j) / tall;
        for (let x = Math.round(cx - reach); x <= cx + reach; x++) {
          const shaded = x > cx + reach * 0.24;
          desert.put(x, 74 - tall + j, pick(shaded ? [0xc89878, 0xa87868, 0x8c6460] : [0xfcecc0, 0xf0d09c, 0xdcb47c], 0.6 + vnoise(x / 8, j / 2, 62) * 0.8 + (j % 4 === 3 ? 0.6 : 0), x, j));
        }
      }
    }
    for (let x = 0; x < 560; x++) for (let y = Math.round(73 - vnoise(x / 9, 1, 63) * 6); y < 90; y++) desert.put(x, y, pick([0xb8c878, 0x8ca860, 0x6c8c54, 0x507048], (y - 68) * 0.2 + vnoise(x / 6, y / 3, 64), x, y));
    for (let y = 0; y < 70; y++) for (let x = 0; x < 560; x++) river.put(x, y, pick([0x8cc8c8, 0x5ca4b0, 0x3c8098, 0x2c607c], 0.4 + y / 28 + (vnoise(x / 26, y / 1.5, 65) - 0.5) * 1.8, x, y));
    D.paintLand(land, {
      top: 0, line: (x) => bank(x - 40), seed: 66,
      cols: (x, y) => (vnoise(x / 38, y / 13, 67) + (y - 226) * 0.004 > 0.5 ? [0xf0d0a0, 0xd8b080, 0xb88c64, 0x946c50, 0x70503f] : [0xc8dc80, 0x98b85c, 0x70984c, 0x527c40, 0x3c6034]),
      marks: [['grass', 12, [0xe0eca0, 0x90b058, 0x486c38]], ['stone', 2, [0xf4e4c4, 0xb89c80, 0x786454]]],
      over: (x, y, p) => D.trail(x, y, 238 + Math.sin(x / 50) * 3, 6 + p * 5, [0xf8dcac, 0xd8b484], 68),
    });
    const hut = k.layer(140, 100);
    D.paintHouse(hut, 4, 99, { w: 104, h: 88, cols: [0xf0d4a4, 0xd8b484, 0xb48c68, 0x84644f], windows: [], side: 24, brick: true, seed: 69 });
    for (let y = 32; y < 100; y++) for (let x = 62; x < 90; x++) hut.put(x, y, y < 36 ? 0x80583c : x < 64 || x > 87 ? 0x946c50 : 0x38262c);
    for (let y = 36; y < 50; y++) for (let x = 24; x < 36; x++) hut.put(x, y, y === 36 || x % 4 === 0 ? 0x80583c : 0x38262c);
    return {
      desert, river, eland: land, hut, date: D.paintPlant(k, 'date', 70, 1.8), date2: D.paintPlant(k, 'date', 71, 1.3), dates: [72, 73].map((seed) => D.paintPlant(k, 'date', seed, 0.5)),
      papyrus: [74, 75].map((seed) => D.paintPlant(k, 'papyrus', seed, 0.9)),
    };
  }

  function egypt(f, s, A, t, v, n) {
    f.camera(0);
    const night = n >= 19, dream = s.track('nileDream', n === 20 ? 1.2 : n === 19 && v > 1.4 ? 1 : 0, 2);
    if (night) { D.overcast(f); D.moon(f, 176, 96, 0.4, 8); } else D.shine(f, 176, 104, { r: 11, halo: 140 });
    D.drawStars(f, t, A.stars, s.track('nileStars', night ? 0.9 : 0, 2));
    f.layer(A.desert, 1, { x: -40, y: 66 });
    D.place(f, A.dates[0], 164, 148, { flat: true });
    D.place(f, A.dates[1], 402, 148, { flat: true });
    f.layer(A.river, 1, { x: -40, y: 146 });
    f.water(0, 146, 480, 208, 146, 1);
    D.place(f, A.papyrus[0], 214, 204);
    D.place(f, A.papyrus[1], 470, 208);
    f.layer(A.eland, 1, { x: -40 });
    const P = f.at(1);
    if (!night) D.flock(P, t, 6, 74, 0x7c6c74);
    f.layer(A.hut, 1, { x: -8, y: 126 });
    D.place(f, A.date2, 446, 220);
    D.place(f, A.date, 392, 228);
    D.windGrass(P, t, [130, 480, 206, 268], [0xe8f0a8, 0x88ac58], { count: 110, seed: 76, on: (x, y) => Math.abs(y - 238) > 12 });
    f.light(70, 196, 80, s.track('hutLamp', night ? 0.7 : 0.1, 2) + Math.sin(t * 6) * 0.02, 1);
    if (night) f.light(240, 236, 90, 0.35, 1);
    if (dream > 0) f.light(322, 206, 120, dream, 1);

    const settled = n === 15 && v > 0.5;
    D.drawCast(f, s, A.mem, {
      josephE: { person: 'nazjoseph', x: night ? 256 : settled ? 282 : 340, y: 242, scale: 2, dir: night ? 1 : v > 4 ? 1 : -1, pose: night ? 'lie' : 'stand', hold: night ? undefined : 'staff', look: !night && v > 5 ? 'up' : 'ahead' },
      maryE: !night && { person: 'mary', x: settled ? 236 : 300, y: 246, scale: 2, dir: v > 4 ? 1 : -1, hold: 'baby', look: v > 5 ? 'down' : 'ahead', smile: v > 3 },
      maryN: night && { person: 'mary', x: 122, y: 236, scale: 2, dir: 1, pose: 'sit', look: n === 20 && v > 3 ? 'ahead' : 'down' },
      boyN: night && { person: 'samuel', x: 158, y: 242, scale: 1, dir: 1, cloth: [0xfcf4e0, 0xe0d0b4, 0xa89880], pose: 'lie' },
      angelE: (n === 20 || n === 19 && v > 1.4) && { person: 'angel', x: 326, y: 238, scale: 2, dir: n === 20 && v > 1 && v < 5 ? 1 : -1, cloth: ANGEL, hand: n === 20 && v > 1 ? [8, -19] : [7, -13], fade: 2 },
    }, { josephE: 340, maryE: 300, maryN: 122, boyN: 158, angelE: 326 }, { walk: () => ({ pace: 30, max: 4 }), wind: 0.5 });
  }

  // ---- Galilee: one road over the hills, 810 pixels long
  const hill = (x) => 178 - 26 * Math.exp(-(((x - 110) / 110) ** 2)) + Math.sin(x / 47) * 4;
  const road = (x) => Math.round(224 + Math.sin(x / 64) * 6);
  const TOWN = 664;

  function paintGalilee(k) {
    const far = k.layer(760, 130), middle = k.layer(890, 150), land = k.layer(890, 270);
    const hermon = (x) => 78 - 62 * Math.exp(-((Math.abs(x - 430) / 105) ** 1.5)) + Math.sin(x / 13) * 3 + Math.sin(x / 41) * 5;
    D.paintRange(far, { ridge: hermon, cols: [0xc8d8ec, 0xa4b8d8, 0x849cc4, 0x7088b0], foot: 0xdce4e4, grain: 22, light: -1, snow: 24, seed: 81 });
    D.paintLand(middle, {
      top: 0, line: (x) => 54 + Math.sin(x / 70) * 9 - 36 * Math.exp(-(((x - TOWN - 40) / 130) ** 2)), seed: 82,
      cols: [0xc4d49c, 0xa4bc84, 0x88a870, 0x709464, 0x5c8058], marks: [['grass', 8, [0xd4e0a8, 0x809c68, 0x547450]]],
    });
    D.paintLand(land, {
      top: 0, line: (x) => hill(x - 40), seed: 83, cols: GRASS, marks: FLOWERS,
      over: (x, y, p) => D.trail(x, y, road(x - 40) + 3, 6 + p * 5, [0xf4e0b8, 0xd4b890], 84),
    });
    const nazareth = k.layer(230, 90), judaea = k.layer(130, 60);
    D.paintTown(nazareth, { rise: (x) => 40 * Math.sin((x / 230) * Math.PI), rows: 4, seed: 85, cols: HONEY, haze: 0.2, x0: 6, x1: 196 });
    D.paintTown(judaea, { rise: (x) => 14 * Math.sin((x / 130) * Math.PI), rows: 2, seed: 86, cols: [0xd0a8a0, 0xac8488, 0x846474, 0x644c60], haze: 0.3, x0: 6, x1: 100, lit: 0.5 });
    const clouds = k.layer(900, 70);
    D.paintCloud(clouds, 'cumulus', 87, [0xfffaf0, 0xf0e4dc, 0xd4ccd8, 0xb4b4cc], 0.4);
    return { gfar: far, gmiddle: middle, gland: land, nazareth, judaea, clouds, oak: D.paintPlant(k, 'oak', 88, 1.5), golives: [89, 90, 91].map((seed) => D.paintPlant(k, 'oak', seed, 0.6, OLIVE)), cypress: D.paintPlant(k, 'cypress', 92, 1) };
  }

  function galilee(f, s, A, t, v, n) {
    f.camera(s.track('galileeCam', { 21: 0, 22: 40, 23: 330 }[n], 4));
    if (n === 23) D.shine(f, 120, 92, { r: 11, halo: 140 });
    else if (n === 21) D.shine(f, 330, 126, { r: 11, halo: 140 });
    else D.overcast(f);
    f.layer(A.gfar, 0.5, { x: -40, y: 56 });
    if (n === 23) D.drift(f, t, A.clouds, 0.1, 3, { y: 84 });
    f.layer(A.gmiddle, 1, { x: -40, y: 98 });
    f.layer(A.judaea, 1, { x: 62, y: 104 });
    f.layer(A.nazareth, 1, { x: TOWN - 100, y: 100 });
    f.layer(A.gland, 1, { x: -40 });
    const P = f.at(1);
    D.place(f, A.golives[0], 330, 200);
    D.place(f, A.golives[1], 560, 206);
    D.place(f, A.golives[2], 780, 210);
    D.place(f, A.cypress, 602, 204);
    D.place(f, A.oak, 424, 214);
    D.drawFlock(f, t, 'sheep', 9, [640, 780, 240, 262], { seed: 93, scale: 1 });
    D.windGrass(P, t, [-10, 820, 196, 268], [0xe4e8a8, 0x90a45c], { count: 130, seed: 94, on: (x, y) => Math.abs(y - road(x) - 3) > 11 });
    if (n !== 23) D.flock(P, t, 5, 88, 0x5c5468);
    f.light(120, 140, 70, s.track('archelaus', n === 22 && v > 0.6 ? 0.9 : 0, 2), 1);
    const warned = s.track('warned', n === 22 && v > 3.4 ? 0.9 : 0, 1.6);
    if (warned > 0) f.light(244, 208, 80, warned, 1);

    const start = n === 21 && v < 0.5, x = n === 21 ? (start ? 70 : 196) : n === 22 ? 240 : 556, back = n === 22 && v > 0.8 && v < 4;
    const at = D.drawCast(f, s, A.mem, {
      josephG: { person: 'nazjoseph', x, dir: back ? -1 : 1, hold: 'staff', look: n === 22 && v >= 4 && v < 6 ? 'up' : 'ahead', smile: n === 23 },
      maryG: { person: 'mary', x: x - 34, dir: n === 22 && back ? -1 : 1, look: n === 21 && v > 4 ? 'down' : 'ahead', hand: n === 22 && v > 2 ? [4, -15] : null, smile: n !== 22 },
    }, { josephG: 70, maryG: 36 }, { feet: road, walk: () => ({ pace: 46, max: 6 }), wind: 0.7 });
    if (at.maryG) {
      const cx = Math.round(at.maryG.x + 16);
      D.child(P, cx, road(cx) + 3, { scale: 1, dir: 1, cloth: 0xfcf0d8, t, seed: 3, figure: 'jesus' });
    }
    D.drawCrowd(f, s, A.mem, 'neighbour', 5, (i) => (n === 23 ? { x: [606, 622, 642, 690, 706][i], y: road(620) + [2, 8, -2, 4, 12][i], scale: 1, ...D.idle(t, i, -1), smile: true } : null));
  }

  D.scene({
    id: 'wise-men',
    textArea: 'top',
    verses: {
      '2:1': 'In Herod’s palace above Jerusalem, wise men from the east walk in between the great columns.',
      '2:2': 'The eldest turns and points out past the columns, where a star shows even in the gold of evening.',
      '2:3': 'Herod steps forward with a hand to his chest, and the light goes uneasy over the city.',
      '2:4': 'Chief priests and scribes come in, and Herod holds out a hand and demands an answer.',
      '2:5': 'A priest opens a scroll and reads, and another points south, toward Bethlehem.',
      '2:6': 'Sunlight breaks over the southern hills as the prophet’s words are read: out of thee shall come a Governor.',
      '2:7': 'By night, beside one flame, Herod comes down to the wise men and questions them in secret.',
      '2:8': 'Herod points the way to Bethlehem. The wise men bow and take their leave.',
      '2:9': 'The star moves ahead of them over the dark hills, and comes to rest above one house in Bethlehem.',
      '2:10': 'Below the star the wise men stop, look up, and lift their arms for joy.',
      '2:11': 'Inside, by lamplight, they kneel before the child in Mary’s arms and hold out gold, frankincense and myrrh.',
      '2:12': 'The wise men sleep beside their camels, wake from a dream, and leave by another road.',
      '2:13': 'As Joseph sleeps on the floor of the house, the angel of the Lord stands over him and points the way out.',
      '2:14': 'In the dark Joseph takes up a sack, and Mary carries the child down the hill beside him.',
      '2:15': 'They come to a mud-brick house by the Nile, where palms stand over the water, and there they stay.',
      '2:16': 'Under a red sky Herod rages in his hall, and his soldiers go out with their orders.',
      '2:17': 'A grey morning in Bethlehem, with no lamp lit. Jeremiah, who spoke of this day, looks on.',
      '2:18': 'The mothers of Bethlehem sink to the ground and weep in the rain, and will not be comforted.',
      '2:19': 'Night on the Nile. Joseph sleeps beside the water, and the angel comes to him again.',
      '2:20': 'The angel lifts a hand toward the land of Israel: those who sought the child’s life are dead.',
      '2:21': 'At sunset Joseph, Mary and the boy walk over the hills into the land of Israel.',
      '2:22': 'Joseph stops and looks back toward Judaea, afraid. Then light falls on him, and he turns to Galilee.',
      '2:23': 'On a clear morning they come under a great oak to Nazareth, where neighbours are waiting.',
    },
    setup(k) {
      const olivet = k.layer(560, 100);
      D.paintLand(olivet, {
        top: 0, line: (x) => 34 + Math.sin(x / 58) * 9 + Math.sin(x / 21) * 2, seed: 22,
        cols: [0xc4c890, 0xa4b078, 0x889868, 0x70845c, 0x5c7054], marks: [['grass', 9, [0xd4d8a0, 0x788c5c, 0x506444]]],
      });
      return { mem: {}, olivet, court: paintCourt(k), jerusalem: paintJerusalem(k), ...paintBethlehem(k), ...paintEgypt(k), ...paintGalilee(k), stars: D.makeStars(170, 520, 150) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, SKY_OF[n], HORIZON[where], 2.4);
      f.haze = 0.08;
      f.wash = 0.45;
      ({ court, bethlehem, egypt, galilee })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      if (where === 'bethlehem') {
        D.haze(f, t, 150, 186, n >= 17 ? 0xb8b0b8 : 0x8c94c8, n >= 17 ? 0.24 : 0.12, 4);
        if (A.shine > 0.05 && Math.abs(A.starX - STAR[0]) < 60) {      // the star's light, coming down on the roof
          const x = Math.round(A.starX), near = 1 - Math.abs(A.starX - STAR[0]) / 60;
          for (let y = STAR[1] + 4; y < HOUSE.roof; y++) {
            const half = 3 + (y - STAR[1]) * 0.24;
            for (let dx = -Math.floor(half); dx <= half; dx++) if ((1 - Math.abs(dx) / half) * A.shine * near > bayer(x + dx, y)) f.blend(x + dx, y, 0xfcecb8, 0.3);
          }
        }
      }
      const rain = s.track('rain', n === 18 ? 1 : 0, 2);
      if (rain > 0.02 && where === 'bethlehem') {
        for (let i = 0; i < 130; i++) {
          const y = Math.floor((h2(i, 95) * 270 + t * (150 + h2(i, 96) * 60)) % 270), x = Math.floor(h2(i, 97) * 500 - y * 0.12);
          for (let j = 0; j < 5; j++) f.blend(x - Math.floor(j / 3), y + j, 0xd0d4e4, 0.3 * rain);
        }
      }
      if (where === 'egypt') D.haze(f, t, 138, 160, n === 15 ? 0xfce8b8 : 0xa880a8, 0.16, 5);
      if (where === 'egypt' && n >= 19) D.shaft(f, t, 326, 238, s.track('nileShaft', n === 20 ? 0.7 : v > 1.4 ? 0.45 : 0, 2), { spread: 30, lean: 30, color: 0xfcecc0 });
      if (where === 'galilee') D.haze(f, t, 140, 172, n === 23 ? 0xfcf4dc : 0xf0b090, 0.14, 5);
      if (where === 'court' && n === 6) D.shaft(f, t, 104, 180, s.track('southShaft', v > 0.6 ? 0.6 : 0, 2), { spread: 34, lean: -20, color: 0xfcdc98 });
    },
  });
})(globalThis.Diorama);
