// Isaiah 45. Cyrus and the gates of brass; light and darkness; the potter and the clay; every knee shall bow.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, mixc, TAU } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const ease = (x) => { const u = clamp(x, 0, 1); return u * u * (3 - 2 * u); };
  const mix = (a, b, k) => a + (b - a) * k;
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.7), 0, cols.length - 1)];

  const PLACE = { 1: 'gate', 2: 'gate', 3: 'vault', 4: 'gate', 5: 'gate', 9: 'shed', 10: 'shed', 11: 'shed', 16: 'idol', 19: 'vault', 20: 'idol', 21: 'idol' };
  const placeOf = (n) => PLACE[n] || ([6, 7, 8, 12, 15, 18].includes(n) ? 'oak' : 'city');

  const SKIES = {
    shut: { cols: [0x282c5c, 0x5c4878, 0xa8607c, 0xe89468, 0xfcd488], amb: [0.42, 0.44, 0.62] },
    sunrise: { cols: [0x3c4c8c, 0x7c6498, 0xd0787c, 0xf8ac68, 0xffe49c], amb: [1, 0.93, 0.88] },
    buried: { cols: [0xf8e0a8, 0xf8dca0, 0xfcd890, 0xfce0a0, 0xfff0c0], amb: [0.36, 0.36, 0.5] },
    first: { cols: [0x3c4888, 0x7868a0, 0xc88494, 0xf4b080, 0xfce0a0], amb: [0.86, 0.78, 0.8] },
    day: { cols: [0x3c7cb8, 0x68a4cc, 0xa0c8d4, 0xd4e0cc, 0xf8ecc4], amb: [1.04, 1, 0.94] },
    evening: { cols: [0x343468, 0x6c5088, 0xb86c80, 0xf0a068, 0xfcd488], amb: [0.78, 0.68, 0.76] },
    yard: { cols: [0x78b0d0, 0xa0c8d4, 0xccdcd0, 0xf0e8c4, 0xfcf0c4], amb: [1, 0.95, 0.88] },
    red: { cols: [0x2c1c40, 0x5c2850, 0xa03c50, 0xdc6c48, 0xf8ac58], amb: [0.78, 0.6, 0.66] },
    ash: { cols: [0x181834, 0x302850, 0x583c68, 0x885470, 0xb87470], amb: [0.62, 0.56, 0.74] },
    truth: { cols: [0x4c5c98, 0x907ca8, 0xe09c90, 0xfcc880, 0xfff0b0], amb: [0.94, 0.86, 0.84] },
    morning: { cols: [0x4088c0, 0x74b0d0, 0xacd0d8, 0xdce8d4, 0xf8f0cc], amb: [1.02, 1, 0.95] },
    amber: { cols: [0x5c6ca0, 0x9c8ca4, 0xdcac90, 0xf8cc80, 0xfce8a8], amb: [1, 0.9, 0.8] },
    glory: { cols: [0x4c74b4, 0x8ca4c8, 0xd8c8b4, 0xfce0a0, 0xfff4c4], amb: [1.06, 1, 0.88] },
  };
  const skyOf = (n) => ({
    1: 'sunrise', 2: 'sunrise', 3: 'buried', 4: 'sunrise', 5: 'sunrise', 6: 'first', 7: 'day', 8: 'day', 9: 'yard', 10: 'yard', 11: 'yard', 12: 'evening', 13: 'morning', 14: 'amber',
    15: 'day', 16: 'red', 17: 'evening', 18: 'evening', 19: 'buried', 20: 'ash', 21: 'truth', 22: 'morning', 23: 'glory', 24: 'glory', 25: 'glory',
  })[n];

  const P0 = D.PEOPLE;
  P0.cyrus = { ...P0.lot, cloth: [0xb878c0, 0x88489c, 0x542c6c] };
  P0.cyrusPotter = { ...P0.boaz, cloth: [0xd8a070, 0xb07048, 0x784430] };
  P0.cyrusIsrael = { ...P0.lot, cloth: [0xf4ecd8, 0xd4c4a8, 0x9c8c7c] };
  P0.cyrusAngry = { ...P0.zealot, cloth: [0x8c3c44, 0x642834, 0x401c28] };
  const CROWN = [0xf4d070, 0xc89038];
  const CLOUD = [0xfffaf0, 0xf4ece4, 0xdcd8e0, 0xb8bcd0, 0x98a4c0];

  // ---------------------------------------------------------------- the gate
  const G0 = 166, G1 = 314, SPRING = 104, FLOOR = 214, LEAF = 78, LTOP = 22;
  const BLUES = [0x74acd0, 0x4880b4, 0x30609c, 0x204880, 0x163260, 0x0e2044];
  const GOLDS = [0xfce4a0, 0xecb858, 0xb87c38, 0x744c30];

  function paintGate(k) {
    const far = k.layer(560, 60), land = k.layer(560, 270), wall = k.layer(480, 270);
    D.paintRange(far, { ridge: D.ridge(4501, 30, 14, 70, 0.4), cols: [0xe0a890, 0xb88090, 0x906888, 0x74587c], foot: 0xf8c890, grain: 18, seed: 4501 });
    D.paintLand(land, {
      top: 120, line: (x) => 143 + Math.sin(x / 40) * 2, seed: 4502,
      cols: (x, y) => (vnoise(x / 40, y / 9, 4503) > 0.52 ? [0xe8d08c, 0xc8b468, 0xa09450, 0x788044, 0x5c6c40] : [0xf4c890, 0xe0a878, 0xc08864, 0x986854, 0x744c48]),
      marks: [['grass', 12, [0xf8e8a0, 0xb4a858, 0x6c7440]]],
    });
    const cx = (G0 + G1) / 2, r = (G1 - G0) / 2;
    for (let y = 0; y < FLOOR; y++) for (let x = 0; x < 480; x++) {
      const dx = (x - cx) / r, dy = y < SPRING ? (y - SPRING) / 74 : 0, d = Math.hypot(dx, dy);
      if (y >= SPRING ? Math.abs(dx) < 1 : d < 1) continue;
      const out = y >= SPRING ? Math.abs(x - cx) - r : (d - 1) * r;
      if (out < 17) {
        // a border of white and gold rosettes between two gold lines
        const along = y >= SPRING ? (y - SPRING) + (dx < 0 ? 3 : 3) : (Math.atan2(-dy, Math.abs(dx))) * r * -1;
        const a = D.mod(along, 14) - 7, b = out - 8.5, q = Math.hypot(a, b);
        if (out < 2 || out > 15) L(wall, x, y, pick(GOLDS, 0.6 + (out > 15 ? 0.7 : 0), x, y));
        else if (q < 1.7) L(wall, x, y, 0xf0b850);
        else if (q < 5.2 && Math.cos(Math.atan2(b, a) * 8) > -0.35) L(wall, x, y, q < 4 ? 0xe8e4dc : 0xb8b8c8);
        else L(wall, x, y, 0x1c3c70);
        continue;
      }
      const course = Math.floor(y / 5), xx = x + (course % 2) * 6, brick = Math.floor(xx / 12);
      let tone = 1.5 + (h2(brick, course + 4504) - 0.5) * 1.1 + clamp(out / 170, 0, 1) * 2.4 + (vnoise(x / 30, y / 24, 4505) - 0.5) * 0.8;
      if (y % 5 === 0 || xx % 12 === 0) tone += 0.8;
      L(wall, x, y, pick(BLUES, tone, x, y));
      for (const row of [72, 206]) {
        if (y >= row && y < row + 6) L(wall, x, y, y === row || y === row + 5 ? pick(GOLDS, 1 + out / 150, x, y) : (Math.floor((x + y) / 5) % 2 ? 0xc8c4c4 : 0x142c58));
      }
    }
    // lions of raised brick, striding toward the arch
    for (const [x, y, dir] of [[44, 126, 1], [104, 126, 1], [44, 188, 1], [104, 188, 1], [436, 126, -1], [376, 126, -1], [436, 188, -1], [376, 188, -1]]) paintLion(wall, x, y, dir);
    const STONE = [0xc8b8b0, 0x9c90a0, 0x706c8c, 0x4c4c70, 0x343454, 0x20203c];
    for (let y = FLOOR; y < 270; y++) for (let x = 0; x < 480; x++) {
      const p = (y - FLOOR) / 56, row = Math.floor(Math.sqrt(p) * 5), u = (x - 240) / (y - 128) * 2.6 + (row % 2) * 0.5;
      const edge = Math.sqrt(p) * 5 % 1 < 0.1 || D.mod(u, 1) < 0.03;
      const tone = 1.4 + Math.abs(x - 240) / 130 + (h2(Math.floor(u) + 40, row + 4506) - 0.5) * 0.7 + (vnoise(x / 9, y / 3, 4507) - 0.5) * 0.8 + (edge ? 1 : 0);
      L(wall, x, y, pick(STONE, tone, x, y));
    }
    // one leaf of brass, as a table of colours: planks, chased bands with bosses, bars of iron
    const BRASS = [0xffdc94, 0xe0a058, 0xb0743c, 0x7c4c34, 0x4c3030], IRON = [0xa8b0c0, 0x747c94, 0x4c5470, 0x303650];
    const high = FLOOR - LTOP + 1, leaf = new Int32Array(LEAF * high);
    for (let y = 0; y < high; y++) for (let x = 0; x < LEAF; x++) {
      const band = y % 32, bar = (y + 14) % 64;
      let c;
      if (bar < 8 && x > 3) c = pick(IRON, bar === 0 ? 0 : 0.7 + bar * 0.26 + (vnoise(x / 6, y, 4508) - 0.5) * 0.8, x, y);
      else if (band < 11) {
        const a = x % 11 - 5, b = band - 5, q = Math.hypot(a, b);
        c = pick(BRASS, band === 0 ? 0 : band === 10 ? 3 : q < 3.4 ? 0.7 + (a + b) * 0.28 : 1.9, x, y);
      } else c = pick(BRASS, 1.9 + (x % 13) * 0.07 + (vnoise(x / 3, y / 16, 4509) - 0.5) * 1.2 + (x % 13 === 0 ? 1.4 : x % 13 === 1 ? -0.7 : 0), x, y);
      if (x < 2 || x > LEAF - 3) c = x === LEAF - 1 ? 0xffe4a8 : 0x7c4c34;
      leaf[y * LEAF + x] = c;
    }
    return { gfar: far, gland: land, gwall: wall, leaf, high };
  }
  function L(layer, x, y, c) { layer.put(x, y, c); }

  // A striding lion in raised gold brick, 48 long, its feet on row y.
  function paintLion(layer, cx, cy, dir) {
    const cell = new Map(), put = (x, y, tone) => cell.set(`${Math.round(x)},${Math.round(y)}`, tone);
    const oval = (x0, y0, rx, ry, lit) => {
      for (let y = Math.floor(y0 - ry); y <= y0 + ry; y++) for (let x = Math.floor(x0 - rx); x <= x0 + rx; x++) {
        const u = (x - x0) / rx, v = (y - y0) / ry;
        if (u * u + v * v <= 1) put(x, y, lit + (v + 1) * 0.75);
      }
    };
    const leg = (pts, w, lit) => {
      for (let i = 0; i + 1 < pts.length; i++) for (let u = 0; u <= 1; u += 0.05) for (let d = 0; d < w; d++) put(mix(pts[i][0], pts[i + 1][0], u) + d, mix(pts[i][1], pts[i + 1][1], u), lit + d * 0.35);
      const [fx, fy] = pts[pts.length - 1];
      for (let d = 0; d < w + 2; d++) put(fx + d, fy, lit + 0.4);
    };
    leg([[-13, -13], [-10, -7], [-13, 0]], 3, 1.9);
    leg([[8, -12], [6, -6], [5, 0]], 3, 1.9);
    for (let u = 0; u <= 1; u += 0.03) put(-18 - Math.sin(u * 2.6) * 7, -20 + u * 13, 1.1);
    oval(-25 + 4, -7, 2, 2, 0.8);
    oval(-3, -17, 17, 6, 0.3);
    oval(-13, -16, 6, 7, 0.2);
    leg([[-17, -13], [-15, -7], [-20, 0]], 4, 0.6);
    leg([[10, -13], [14, -7], [15, 0]], 4, 0.6);
    oval(12, -19, 8, 10, 1.3);
    for (let i = 0; i < 26; i++) { const q = h2(i, 4515) * TAU, w = 4 + h2(i, 4516) * 4; put(12 + Math.cos(q) * w, -19 + Math.sin(q) * w * 1.2, 2.6); }
    oval(18, -21, 5, 5, 0.1);
    oval(23, -19, 3, 2.6, 0.3);
    put(19, -22, 3); put(20, -22, 3); put(25, -20, 3); put(22, -17, 3); put(23, -17, 3); put(24, -17, 3); put(14, -26, 0.4); put(15, -27, 0.4); put(15, -26, 1.4);
    for (const [key, tone] of cell) {
      const [x, y] = key.split(',').map(Number), edge = !cell.has(`${x},${y + 1}`) ? 1.1 : !cell.has(`${x},${y - 1}`) ? -0.7 : 0;
      L(layer, cx + x * dir, cy + y, pick(GOLDS, tone + edge + ((cy + y) % 5 === 0 ? 0.45 : 0), cx + x, cy + y));
    }
  }

  // Each leaf is hinged at the jamb and swings in toward us; `broken` (0 to 3 seconds) drops it to the floor in eighteen pieces.
  function drawLeaf(P, A, side, open, broken) {
    const ang = open * 2.05, hinge = side < 0 ? G0 - 5 : G1 + 5, reach = Math.cos(ang), near = Math.sin(ang) * 0.17, mid = 118, high = A.high;
    for (let ci = 0; ci < 3; ci++) for (let cj = 0; cj < 6; cj++) {
      const u0 = ci / 3, u1 = (ci + 1) / 3, x0 = hinge - side * LEAF * u0 * reach, x1 = hinge - side * LEAF * u1 * reach;
      const seed = ci * 7 + cj + (side + 1) * 40, tau = Math.max(0, broken - 0.15 - h2(seed, 4511) * 0.9 - (5 - cj) * 0.08);
      const rest = 228 + h2(seed, 4512) * 22, top0 = LTOP + (cj / 6) * high, fall = 210 * tau * tau, landed = clamp((top0 + fall + 32 - rest) / 10, 0, 1);
      const flat = tau > 0 ? mix(1, 0.36, landed) : 1, slide = landed * (h2(seed, 4513) - 0.5) * 34;
      const lo = Math.round(Math.min(x0, x1)), hi = Math.max(lo + 1, Math.round(Math.max(x0, x1)));
      for (let x = lo; x < hi; x++) {
        const u = clamp((x - hinge) / (-side * LEAF * reach || 1), 0, 0.999), tx = Math.floor(u * LEAF), zoom = 1 + near * u;
        const ya = mid + (top0 - mid) * zoom, tall = (high / 6) * zoom * flat, y0 = tau > 0 ? Math.min(ya + fall, rest - tall) : ya;
        for (let y = Math.round(y0); y < Math.round(y0 + tall); y++) {
          const ty = Math.min(high - 1, Math.floor(((cj + clamp((y - y0) / tall, 0, 0.999)) / 6) * high));
          P.put(x + slide, y, A.leaf[ty * LEAF + tx]);
        }
      }
    }
  }

  function gate(f, s, A, t, v, n) {
    f.camera(0);
    const open = s.track('open', n > 1 || v > 0.8 ? 1 : 0, 4.2), broken = s.track('broken', n > 2 || (n === 2 && v > 1.8) ? 3 : 0, 3.2), straight = s.track('straight', n > 2 || (n === 2 && v > 0.3) ? 1 : 0, 3);
    A.open = open;
    D.shine(f, 240, 108, { r: 32, halo: 170 });
    f.layer(A.gfar, 1, { x: -40, y: 98 });
    f.layer(A.gland, 1, { x: -40, y: 120 });
    const P = f.at(1);
    // the crooked road made straight
    for (let y = 145; y < 216; y++) {
      const p = (y - 145) / 70, mid = 240 + (1 - straight) * Math.sin(3.2 / (p + 0.22)) * (10 + p * 46), half = 1.5 + p * 25;
      for (let x = Math.round(mid - half); x <= mid + half; x++) {
        if (x < G0 || x > G1) continue;
        const e = Math.abs(x - mid) / half;
        P.put(x, y, pick([0xfff0c0, 0xf4d49c, 0xdcb080, 0xb08468], 0.5 + e * 1.4 + (vnoise(x / 5, y / 2, 4514) - 0.5) * 1.2, x, y));
      }
    }
    D.flock(P, t, 6, 74, 0x744c68);
    f.layer(A.gwall, 0);
    const inside = s.track('inside', n >= 4 ? 1 : 0, 2);
    const at = D.drawCast(f, s, A.mem, {
      cyrus: { x: n >= 5 ? 268 : 240, y: Math.round(213 + inside * 23), scale: 2, dir: 1, turban: CROWN, look: n === 4 && v > 1.6 ? 'up' : 'ahead', hand: n === 2 && v < 5 ? [7, -13] : n === 4 && v > 2 ? [4, -15] : null },
    }, { cyrus: 240 }, { walk: () => ({ pace: 14, max: 4 }) });
    const belt = s.track('belt', n >= 5 && !(n === 5 && v < 0.8) ? 1 : 0, 1.4);
    if (at && at.cyrus && belt > 0.05) {
      const Q = f.at(1, { reveal: belt }), x = Math.round(at.cyrus.x), y = Math.round(213 + inside * 23);
      Q.rect(x - 9, y - 29, 18, 3, 0xecb858);
      Q.line(x + 5, y - 30, x - 13, y - 11, 0x5c3428, 3);
      Q.line(x + 5, y - 31, x - 13, y - 12, 0xb87c48, 1);
      Q.rect(x - 15, y - 12, 3, 3, 0xfce4a0);
      Q.rect(x + 4, y - 33, 4, 4, 0xfce4a0);
    }
    drawLeaf(P, A, -1, open, broken);
    drawLeaf(P, A, 1, open, broken);
    const cast = {};
    if (n <= 2) {
      const down = n === 2 || v > 3.4;
      cast.kinga = { person: 'melchizedek', cloth: [0x6cac94, 0x44806c, 0x285448], turban: CROWN, x: n === 2 ? 58 : 118, y: 258, scale: 2, dir: 1, pose: down ? 'kneel' : 'stand', look: down ? 'down' : 'ahead' };
      cast.kingb = { person: 'pharaoh', cloth: [0xd87c60, 0xa84c44, 0x6c2c34], turban: CROWN, x: n === 2 ? 424 : 366, y: 256, scale: 2, dir: -1, pose: down ? 'kneel' : 'stand', look: down ? 'down' : 'ahead' };
    } else {
      cast.jacob = { person: 'cyrusIsrael', x: 112, y: 258, scale: 2, dir: 1, look: v > 3 ? 'up' : 'ahead' };
      cast.israel = { person: 'ruth', x: 82, y: 254, scale: 2, dir: 1, hold: 'baby' };
      cast.exile = { person: 'eliezer', x: 48, y: 260, scale: 2, dir: 1, hold: 'staff' };
    }
    D.drawCast(f, s, A.mem, cast, { kinga: 118, kingb: 366, jacob: -20, israel: -46, exile: -74 }, { walk: () => ({ pace: 34, max: 5 }) });
    if (open < 0.98) f.light(240, 150, 40 + open * 90, 0.5, 1);
    f.light(240, 200, 150, open * 0.5, 1);
    f.light(100, 250, 90, 0.35, 1);
    f.light(380, 250, 90, 0.35, 1);
  }

  // ---------------------------------------------------------------- treasures of darkness
  const STAIR = 104, FOOT = 220, stair = (x) => (x < 84 ? STAIR : x >= 234 ? FOOT : STAIR + Math.floor((x - 84) / 10) * 7.7 + 3);
  const heapTop = (x) => 236 - 116 * Math.exp(-(((x - 388) / 62) ** 2)) - 34 * Math.exp(-(((x - 306) / 26) ** 2)) - (h2(x, 4521) * 2);
  function paintVault(k) {
    const rock = k.layer(480, 270), gold = k.layer(480, 270);
    const R = [0xb8a494, 0x84788c, 0x5c587c, 0x3c3c60, 0x262848, 0x161830];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const inDoor = x >= 42 && x < 80 && y < STAIR && y > (x < 61 ? 50 + ((61 - x) / 19) ** 2 * 12 : 50 + ((x - 61) / 19) ** 2 * 12);
      if (inDoor) continue;
      const st = stair(x), floor = x < 84 ? STAIR : st;
      let tone;
      if (y >= floor) {
        if (x < 240) {
          const step = (x - 84) % 10;
          tone = y - floor < 2 ? 0.4 : x >= 84 && step < 1 ? 1 : 2.4 + (h2(Math.floor((x + (Math.floor(y / 13) % 2) * 11) / 22), Math.floor(y / 13)) - 0.5) * 0.9 + (y % 13 === 0 ? 0.9 : 0) + (vnoise(x / 6, y / 4, 4522) - 0.5);
        } else tone = 1.8 + (vnoise(x / 22, y / 4, 4523) - 0.5) * 2 + (y - floor) / 60;
      } else {
        // the wall and roof, hewn, with great ribs of rock leaning in
        const rib = Math.sin(x / 26 + Math.sin(y / 40) * 1.4 + vnoise(x / 50, y / 60, 4524) * 5);
        tone = 3.1 + rib * 0.9 + (vnoise(x / 8, y / 14, 4525) - 0.5) * 1.6 + clamp((70 - y) / 50, 0, 1.6);
        if (Math.hypot(x - 61, (y - 78) * 0.8) < 34) tone = 1.3 + (vnoise(x / 6, y / 6, 4526) - 0.5) * 1.4;
      }
      rock.put(x, y, pick(R, tone, x, y));
    }
    const AU = [0xfff0a0, 0xffcc48, 0xe8a028, 0xa8641c, 0x643418, 0x38201c];
    const gilt = D.shapes({
      put(x, y, c) { const [r, g, b] = D.rgb(typeof c === 'function' ? c(x, y) : c); gold.put(x, y, pick(AU, (1 - (r + g + b) / 2.4) * 4.2, x, y)); },
      glow() {},
    });
    D.paintJar(gilt, 336, 176, 58);
    D.paintJar(gilt, 446, 170, 46);
    for (let x = 250; x < 480; x++) for (let y = Math.round(heapTop(x)); y < 270; y++) {
      if (y < 0 || y > 236 + 14 * Math.sin(((x - 250) / 230) * Math.PI) + 8) continue;
      const slope = heapTop(x + 3) - heapTop(x - 3);
      gold.put(x, y, pick(AU, 2.4 - clamp(-slope / 9, -1, 1) * 1.1 + (y - heapTop(x)) / 90, x, y));
    }
    const coins = [];
    for (let i = 0; i < 1500; i++) { const x = 252 + h2(i, 4527) * 222, top = heapTop(Math.round(x)); coins.push([Math.round(x), Math.round(top + h2(i, 4528) * (246 - top)), i]); }
    for (const [x, y, i] of coins.sort((a, b) => a[1] - b[1])) {
      const slope = heapTop(x + 5) - heapTop(x - 5), tone = 1.1 + clamp(slope / 14, -1, 1) * 1.2 + h2(i, 4529) * 0.9, w = 3 + Math.floor(h2(i, 4531) * 2 + (y - 110) / 70);
      const at = (j) => AU[clamp(Math.floor(tone + j), 0, 5)];
      gold.rect(x, y + 2, w, 1, at(3));
      gold.rect(x - 1, y, w + 2, 2, at(1));
      gold.rect(x, y - 1, w, 1, at(0));
      gold.rect(x, y, Math.max(1, w - 2), 1, at(-1));
      if (h2(i, 4530) < 0.035) { gold.rect(x, y - 1, 2, 2, h2(i, 7) < 0.5 ? 0x58c0d0 : 0xe05068); gold.put(x, y - 1, 0xfcf4f0); }
    }
    // cups standing in it
    for (const [x, y] of [[292, 206], [352, 178], [416, 160], [396, 216], [330, 226]]) {
      gold.rect(x - 5, y - 13, 11, 7, (px, py) => pick(AU, 0.2 + (px - x + 5) * 0.3, px, py));
      gold.rect(x - 3, y - 6, 7, 2, AU[2]);
      gold.rect(x - 1, y - 4, 2, 4, AU[2]);
      gold.rect(x - 4, y, 9, 2, AU[1]);
      gold.rect(x - 5, y - 13, 11, 1, AU[0]);
    }
    return { rock, gold };
  }
  function vault(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    f.layer(A.rock, 0);
    const hoard = n < 10;
    if (hoard) f.layer(A.gold, 0);
    f.warmColor = [1, 0.8, 0.5];
    f.wash = 0.25;
    f.light(61, 80, 80, 0.7, 1);
    if (hoard) {
      const at = D.drawCast(f, s, A.mem, {
        cyrusv: { person: 'cyrus', x: v > 0.5 ? 262 : 62, scale: 2, dir: 1, turban: CROWN, hold: 'fire', look: v > 6 ? 'up' : 'ahead' },
      }, { cyrusv: 62 }, { feet: stair, walk: () => ({ pace: 40, max: 5.5 }) });
      const x = at && at.cyrusv ? at.cyrusv.x : 262;
      A.torch = clamp((x - 90) / 170, 0, 1);
      f.light(x + 16, stair(x) - 34, 90 + A.torch * 80, 0.95 + Math.sin(t * 9) * 0.04, 1);
      f.light(388, 160, 120, A.torch * 0.75, 1);
    } else {
      const go = v > 1.6;
      D.drawCast(f, s, A.mem, {
        seed: { person: 'cyrusIsrael', x: go ? 118 : 288, scale: 2, dir: go ? -1 : 1, look: 'up' },
        seedwife: { person: 'ruth', x: go ? 156 : 326, scale: 2, dir: go ? -1 : 1, look: 'ahead' },
      }, { seed: 288, seedwife: 326 }, { feet: stair, walk: () => ({ pace: 34, max: 5 }) });
      const k = s.track('spoken', v > 0.6 ? 1 : 0, 3);
      f.light(61, 80, 130, k * 0.9, 1);
      f.light(190, 180, 130, 0.4 + k * 0.4, 1);
    }
  }

  // ---------------------------------------------------------------- the oak between day and night
  const HOUSES = [[92, 178], [116, 184], [60, 190], [142, 176], [330, 180], [358, 187], [386, 178], [412, 190], [436, 182], [300, 174]];
  function paintOak(k) {
    const far = k.layer(560, 130), out = { ofar: far, ocloud: k.layer(900, 80), ocover: k.layer(560, 130), ohouses: k.layer(480, 270), stars: [] };
    D.paintRange(far, { ridge: (x) => D.ridge(4531, 78, 44, 104, 0.5)(x), cols: [0xdce8f0, 0xa4bcd8, 0x7898c0, 0x5c7cac], foot: 0xdce4d8, snow: 26, grain: 24, light: -1, seed: 4531 });
    const river = (y) => 236 + Math.sin((y - 160) / 13) * (18 + (y - 160) * 0.8) - (y - 160) * 1.2;
    const DRY = [[0xf0d8a0, 0xdcbc80, 0xc09868, 0x987454, 0x745444], [0xe4c890, 0xc8a874, 0xa88860, 0x846850, 0x644c40]];
    const LUSH = [[0xe4eca0, 0xb8d070, 0x8cb454, 0x649448, 0x487840], [0xc4dc88, 0x94bc60, 0x68984c, 0x4c7c44, 0x34603c]];
    for (const [key, C] of [['dry', DRY], ['lush', LUSH]]) {
      const plain = k.layer(560, 270), hill = k.layer(560, 270), green = key === 'lush';
      D.paintLand(plain, {
        top: 130, line: (x) => 154 + Math.sin(x / 70) * 3, seed: 4532,
        cols: (x, y) => C[vnoise(x / 60 + y / 30, y / 12, 4533) > 0.5 ? 0 : 1],
        marks: [['grass', green ? 10 : 4, [C[0][0], C[0][2], C[1][3]]]],
        over: (x, y) => {
          const w = 1 + (y - 156) * 0.16, d = Math.abs(x - 40 - river(y));
          return y > 157 && d < w ? (vnoise(x / 5, y, 4534) > 0.6 ? 0xd4ecf0 : 0x6ca8c8) : y > 157 && d < w + 2 ? (green ? 0x4c8048 : 0xecd8a8) : null;
        },
      });
      D.paintLand(hill, {
        top: 170, line: (x) => 236 - 26 * Math.exp(-(((x - 285) / 150) ** 2)), seed: 4535, swell: 1.4,
        cols: (x, y) => C[vnoise(x / 50 + y / 40, y / 24, 4536) > 0.52 ? 0 : 1],
        marks: green ? [['grass', 15, [0xecf4a8, 0x9cc060, 0x3c6c3c]], ['grass', 1.6, [0xfcf4e8, 0xf0c0c8, 0x5c8c4c]], ['grass', 1.2, [0xf8c860, 0xe08c50, 0x5c8c4c]]] : [['grass', 6, [0xf4e0a4, 0xb89860, 0x745444]], ['crack', 2, [0x8c6850, 0x745444, 0x644c40]], ['stone', 2, [0xf4e4c8, 0xb8a08c, 0x786460]]],
      });
      for (let i = 0; green && i < 260; i++) {
        const x = h2(i, 4537) * 560, y = 162 + h2(i, 4538) ** 1.4 * 60, r = 1.4 + (y - 158) * 0.05;
        if (vnoise(x / 40, y / 14, 4539) < 0.52 || Math.abs(x - 40 - river(y)) < 14) continue;
        plain.ellipse(x, y - r - 130, r * 1.2, r, (px, py) => (py + 130 < y - r * 1.4 ? 0xa4c468 : py + 130 < y - r * 0.6 ? 0x649448 : 0x386840));
      }
      out[`plain${key}`] = plain;
      out[`hill${key}`] = hill;
    }
    out.oak = D.paintPlant(k, 'oak', 4540, 1.45, [0xd8e07c, 0xa4c058, 0x74984a, 0x4c7444, 0x34543c]);
    D.paintCloud(out.ocloud, 'cumulus', 4541, CLOUD, 0.4);
    // one great towering cloud, wide enough to hide the sun
    const heads = [];
    for (let i = 0; i < 46; i++) {
      const u = i / 45, x = 20 + u * 400, crown = 92 - 62 * Math.exp(-(((x - 150) / 70) ** 2)) - 26 * Math.exp(-(((x - 300) / 60) ** 2));
      heads.push([x, crown + h2(i, 4542) * 22, 13 + h2(i, 4546) * 13]);
      if (i % 2) heads.push([x, crown + 34 + h2(i, 4547) * 16, 20 + h2(i, 4548) * 8]);
    }
    for (let y = 0; y < 128; y++) for (let x = 0; x < 560; x++) {
      let best = 0, up = 0;
      for (const [hx, hy, hr] of heads) { const d = 1 - Math.hypot(x - hx, (y - hy) * 1.1) / hr; if (d > best) { best = d; up = (hy - y) / hr - (x - hx) / hr * 0.4; } }
      if (best > 0) out.ocover.put(x, y, pick(CLOUD, 1.1 - up * 1.3 + Math.max(0, y - 50) / 48, x, y));
    }
    for (const [i, [x, y]] of HOUSES.entries()) D.paintHouse(out.ohouses, x - 7, y, { w: 12 + (i % 3) * 3, h: 9 + (i % 2) * 3, cols: [0xf8e8c8, 0xdcc09c, 0xb08c74, 0x745c5c], windows: [] });
    for (let i = 0; i < 190; i++) out.stars.push([Math.floor(h2(i, 4543) * 480), Math.floor(h2(i, 4544) ** 1.2 * 146), h2(i, 4545)]);
    return out;
  }
  const NIGHTS = [0x0c1030, 0x141c48, 0x202c60, 0x304478, 0x486490].map(D.rgb);
  const nightAt = (x, y) => NIGHTS[Math.min(4, Math.floor(clamp(y / 165, 0, 1) * 4 + bayer(x, y)))];
  const veil = (A, x, y) => clamp((x - A.night - Math.sin(y / 26 + 1) * 9) / 70 + 0.5, 0, 1);
  function oak(f, s, A, t, v, n) {
    f.camera(0);
    A.night = s.track('night', n === 7 && v > 0.7 ? 240 : n === 12 && v > 0.3 ? -90 : n === 18 ? 250 : 580, n === 12 ? 6 : 3.4);
    const up = s.track('sunup', n === 6 ? (v > 0.3 ? 1 : 0) : n === 18 ? 0.35 : 2, 4);
    D.shine(f, 58 + up * 12, 142 - up * 36, { r: 13, halo: 130 });
    const sun = f.sunAt;
    D.drift(f, t, A.ocloud, 0.1, 3, { y: 76 });
    const hid = s.track('hid', n === 15 ? 1 : 0, 3.4);
    if (hid > 0.01) f.layer(A.ocover, 0, { x: -68 + Math.round(Math.sin(t * 0.12) * 14), y: 24, reveal: hid, seed: 78 });
    for (let x = Math.max(0, Math.floor(A.night - 50)); x < 480; x++) for (let y = 0; y < 175; y++) if (veil(A, x, y) > bayer(x, y)) f.blendSky(x, y, nightAt(x, y), 1);
    for (const [x, y, m] of A.stars) if (veil(A, x, y) > 0.75) f.blendSky(x, y, [1, 0.97, 0.86], 0.35 + m * 0.5 + Math.sin(t * (1 + m * 2) + m * 40) * 0.15);
    if (A.night < 380) D.moon(f, 408, 62, 0.24, 11);
    f.sunAt = sun;
    f.layer(A.ofar, 1, { x: -40, y: 58 });
    const green = s.track('green', n > 8 || (n === 8 && v > 1.6) ? 1 : 0, 4.5);
    if (green < 1) f.layer(A.plaindry, 1, { x: -40, y: 130 });
    f.layer(A.plainlush, 1, { x: -40, y: 130, reveal: green, seed: 71 });
    const homes = s.track('homes', n >= 18 ? 1 : 0, 3);
    if (homes > 0.01) f.layer(A.ohouses, 1, { reveal: homes, seed: 72 });
    if (green < 1) f.layer(A.hilldry, 1, { x: -40, y: 170 });
    f.layer(A.hilllush, 1, { x: -40, y: 170, reveal: green, seed: 73 });
    const P = f.at(1);
    D.place(f, A.oak, 246, 222);
    if (A.night > 60) D.flock(P, t, 6, 84, 0x54607c);
    D.windGrass(P, t, [0, 480, 238, 268], green > 0.6 ? [0xecf4a8, 0x9cc060] : [0xf4e0a4, 0xb89860], { count: 110, seed: 74, on: () => true });
    A.lamps = homes;
    A.folk = null;
    if (n === 12) {
      const k = s.track('made', v > 3.4 ? 1 : 0, 2.4), Q = f.at(1, { reveal: k });
      D.person(D.scaled(Q, 330, 232, 2), 330, 232, { who: 'cyrusIsrael', dir: -1, look: 'up' });
      D.person(D.scaled(Q, 356, 235, 2), 356, 235, { who: 'ruth', dir: -1, look: 'up' });
      A.folk = [342, 206, k];
    }
    if (n === 15) D.drawCast(f, s, A.mem, { israelk: { person: 'cyrusIsrael', x: v > 0.6 ? 176 : 130, y: 236, scale: 2, dir: -1, look: 'up', hand: v > 3 ? [7, -17] : null } }, { israelk: 130 }, {});
    if (n === 18) {
      D.drawCast(f, s, A.mem, {
        husband: { person: 'boaz', x: v > 0.5 ? 150 : 70, y: 240, scale: 2, dir: 1 },
        wife: { person: 'ruth', x: v > 0.5 ? 122 : 42, y: 243, scale: 2, dir: 1, hold: 'baby' },
      }, { husband: 70, wife: 42 }, {});
    }
  }

  // ---------------------------------------------------------------- the potter's shed
  const SX0 = 256, SX1 = 438, STOP = 70, SFLOOR = 214, WHEEL = 196, HEAD = 196;
  function paintShed(k) {
    const yard = k.layer(560, 270), hills = k.layer(560, 90), room = k.layer(480, 270);
    D.paintRange(hills, { ridge: D.ridge(4551, 40, 24, 90, 0.4), cols: [0xccd8c0, 0xa0b8a4, 0x7c9c94, 0x648488], foot: 0xf0e8c4, grain: 22, seed: 4551 });
    D.paintLand(yard, {
      top: 140, line: (x) => 160 + Math.sin(x / 50) * 4, seed: 4552,
      cols: (x, y) => (vnoise(x / 40, y / 12, 4553) > 0.5 ? [0xf8e4b0, 0xecc88c, 0xd4a874, 0xb08860, 0x886850] : [0xe4e4a0, 0xc0c878, 0x98a860, 0x748850, 0x5c7048]),
      marks: [['grass', 8, [0xf4f0a8, 0xb0b860, 0x6c8048]], ['stone', 3, [0xfcf0d8, 0xd0b898, 0x987c6c]]],
    });
    const MUD = [0xc89870, 0x986c54, 0x6c4c48, 0x4c3440, 0x342434, 0x201828];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const rag = Math.round((vnoise(y / 7, 3, 4554) - 0.5) * 5);
      if (y < SFLOOR && y >= STOP && x >= SX0 + rag && x < SX1 - rag) continue;
      let tone;
      if (y >= SFLOOR) {
        const p = (y - SFLOOR) / 56, sunny = x > SX0 - p * 120 && x < SX1 - p * 60;
        tone = (sunny ? 0.5 : 2.4) + (vnoise(x / 20, y / 4, 4555) - 0.5) * 1.6 + p * 0.8 + (sunny ? 0 : Math.max(0, (120 - x) / 120));
      } else {
        const near = clamp(Math.min(Math.abs(x - SX0), Math.abs(x - SX1)) / 90, 0, 1.6), c = Math.floor(y / 9), xx = x + (c % 2) * 11;
        tone = 2.1 + near * 1.3 + (h2(Math.floor(xx / 22), c + 4556) - 0.5) * 0.7 + (y % 9 === 0 || xx % 22 === 0 ? 0.5 : 0) + (vnoise(x / 14, y / 10, 4557) - 0.5) * 1.1;
        if (y >= STOP && (x === SX0 + rag - 1 || x === SX0 + rag - 2)) tone = 0.2;
        if (y < 44) tone += (44 - y) / 26;
      }
      room.put(x, y, pick(MUD, tone, x, y));
    }
    const WOOD = [0xc89c70, 0xa47850, 0x80583c, 0x5e4030, 0x402c26];
    room.rect(SX0 - 14, STOP - 9, SX1 - SX0 + 28, 9, (x, y) => pick(WOOD, 0.8 + (y - STOP + 9) * 0.3 + (vnoise(x / 12, y, 4558) - 0.5) * 1.6, x, y));
    const jar = (x, y, tall) => D.paintJar(room, x, y, tall);
    for (const [y, list] of [[104, [[40, 26], [64, 34], [92, 22], [118, 32], [146, 24], [172, 30]]], [152, [[34, 30], [62, 22], [86, 28]]]]) {
      const x1 = y === 104 ? 196 : 104;
      room.rect(18, y, x1 - 18, 5, (x, yy) => pick(WOOD, 0.6 + (yy - y) * 0.6 + (vnoise(x / 10, yy, 4559) - 0.5) * 1.4, x, yy));
      for (const [x, tall] of list) jar(x, y, tall);
    }
    // the stool, and the wheel: a head, a shaft and the heavy stone that is kicked
    room.rect(126, 226, 34, 5, (x, y) => pick(WOOD, 0.7 + (y - 226) * 0.4, x, y));
    room.rect(129, 231, 4, 23, WOOD[3]);
    room.rect(153, 231, 4, 23, WOOD[2]);
    room.rect(WHEEL - 3, HEAD + 4, 7, 44, (x, y) => pick(WOOD, 0.8 + (x - WHEEL + 3) * 0.45, x, y));
    room.ellipse(WHEEL, 246, 34, 7, (x, y) => pick([0xe0d0bc, 0xb8a498, 0x8c7c80, 0x605868], 0.8 + (x - WHEEL) / 26 + (y - 242) * 0.18, x, y));
    room.rect(WHEEL - 34, 246, 69, 5, (x, y) => pick([0x9c8c8c, 0x74686c, 0x504858], 0.6 + (x - WHEEL + 34) / 34, x, y));
    room.ellipse(WHEEL, 251, 34, 6, (x, y) => (y > 250 ? 0x504858 : 0x74686c));
    // potsherds: curved broken pieces, each with its lit edge
    const shards = [];
    for (let i = 0; i < 26; i++) shards.push([Math.round(356 + (h2(i, 4560) + h2(i, 4561) - 1) * 66), Math.round(248 + h2(i, 4562) * 14), i]);
    for (const [x, y0, i] of shards.sort((a, b) => a[1] - b[1])) {
      // a curved piece of a wall: a bowl's side, broken along the top
      const w = 5 + Math.floor(h2(i, 4563) * 7), high = 4 + Math.floor(h2(i, 4564) * 5), y = y0 - Math.round(9 * Math.exp(-(((x - 356) / 24) ** 2)));
      const T = h2(i, 4566) < 0.5 ? [0xe0a078, 0xb87050, 0x885040, 0x5c3434] : [0xd8b894, 0xac8468, 0x7c5c4c, 0x543c3c];
      for (let d = -w; d <= w; d++) {
        const foot = Math.round(Math.sqrt(1 - (d / (w + 1)) ** 2) * high), top = Math.round((h2(Math.floor((d + 20) / 3), i) - 0.5) * 3);
        for (let j = top; j <= foot; j++) room.put(x + d, y - high + j, j === top ? T[0] : pick(T, 1 + (d / w) * 1.2 + (j / high) * 0.8, x + d, y + j));
      }
    }
    return { yard, shills: hills, room, olive: D.paintPlant(k, 'oak', 4567, 0.62, [0xc8d0a8, 0xa4b088, 0x7c906c, 0x607458, 0x485844]) };
  }
  // The clay on the wheel. `made` 0 a lump, 1 a jar; `twist` pulls it out of true.
  function drawClay(P, t, made, twist) {
    const tall = Math.round(16 + made * 34), C = [0xf8c8a0, 0xdc9870, 0xb47050, 0x844c3c, 0x583434];
    for (let j = 0; j < tall; j++) {
      const u = j / tall, lump = 17 * Math.sqrt(Math.max(0, 1 - (1 - u) ** 2.2)), neck = u < 0.1 ? 10 : u < 0.22 ? 7 : 8 + 10 * Math.sin(clamp((u - 0.2) / 0.8, 0, 1) * 2.7);
      const half = mix(lump, neck, made), lean = twist * (1 - u) ** 1.3 * Math.sin(t * 5.5) * 13 + twist * Math.sin(t * 8 + u * 6) * 2.5;
      for (let d = -Math.round(half); d <= Math.round(half); d++) {
        const groove = Math.sin(j * 1.3 + d * 0.12 + t * 9) > 0.62 ? 0.5 : 0;
        P.put(Math.round(WHEEL + lean + d), HEAD - tall + j, pick(C, 1.7 - (d / (half + 1)) * 1.4 + groove, d + 40, j));
      }
    }
    P.ellipse(WHEEL, HEAD + 1, 24, 4, (x, y) => (y < HEAD ? 0xc89c70 : Math.sin(x * 0.4 + t * 9) > 0.7 ? 0xa47850 : 0x80583c));
    P.rect(WHEEL - 24, HEAD + 2, 49, 3, 0x5e4030);
  }
  function shed(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 396, 92, { r: 9, halo: 110 });
    f.layer(A.shills, 1, { x: -40, y: 100 });
    f.layer(A.yard, 1, { x: -40, y: 140 });
    const P = f.at(1);
    D.place(f, A.olive, 300, 190);
    D.windGrass(P, t, [SX0, SX1, 176, 212], [0xf4f0a8, 0xb0b860], { count: 40, seed: 75, on: () => true });
    if (n === 11) {
      const go = v > 0.8;
      D.drawCast(f, s, A.mem, {
        sona: { person: 'son', x: go ? 336 : 452, y: 202, dir: -1, hand: v > 4 ? [8, -20] : null },
        sonb: { person: 'daughter', x: go ? 358 : 474, y: 206, dir: -1 },
        sonc: { person: 'son', cloth: [0x90b8c8, 0x6090a8, 0x406880], x: go ? 390 : 506, y: 200, dir: -1 },
      }, { sona: 452, sonb: 474, sonc: 506 }, { walk: () => ({ pace: 40, max: 4 }) });
    }
    f.layer(A.room, 0);
    const made = s.track('made9', n > 9 || (n === 9 && v > 4.6) ? 1 : n === 9 && v > 0.7 ? 0.62 : 0.05, 2.6), twist = s.track('twist', n === 9 && v > 1.8 && v < 4.8 ? 1 : 0, 0.8);
    D.drawCast(f, s, A.mem, {
      potter: { person: 'cyrusPotter', x: 146, y: 250, scale: 3, dir: 1, pose: 'sit', look: n === 9 || n === 10 ? 'down' : 'ahead', hand: n === 11 && v > 1.5 ? [10, -19] : [9, -13 - Math.round(made * 3)] },
    }, { potter: 146 }, {});
    drawClay(f.at(1).as('clay'), t, made, twist);
    if (n === 10) {
      D.drawCast(f, s, A.mem, {
        father: { person: 'boaz', x: v > 0.7 ? 326 : 460, y: 230, scale: 2, dir: v > 4.5 ? 1 : -1, look: v > 4.5 ? 'down' : 'ahead' },
        mother: { person: 'ruth', x: v > 0.7 ? 360 : 494, y: 232, scale: 2, dir: -1, hold: 'baby', look: 'down' },
      }, { father: 460, mother: 494 }, { walk: () => ({ pace: 40, max: 3.6 }) });
    }
    const glow = s.track('works', n === 11 && v > 1 ? 1 : 0, 3);
    f.light(170, 200, 120, 0.42, 1);
    f.light(110, 110, 130, glow * 0.95, 1);
  }

  // ---------------------------------------------------------------- the wooden image
  const IX = 344, IBASE = 226;
  function paintIdol(k) {
    const far = k.layer(560, 110), land = k.layer(560, 270), idol = k.layer(110, 178);
    D.paintRange(far, { ridge: D.ridge(4571, 56, 30, 120, 0.35), cols: [0xd8887c, 0xa45c70, 0x744464, 0x543454], foot: 0xf0a878, grain: 22, light: -1, strata: 7, seed: 4571 });
    D.paintLand(land, {
      top: 150, line: (x) => 208 - 12 * Math.exp(-(((x - 384) / 120) ** 2)) + Math.sin(x / 38) * 2, seed: 4572,
      cols: (x, y) => (vnoise(x / 60, y / 14, 4573) > 0.5 ? [0xf0b088, 0xcc8470, 0xa06060, 0x744854, 0x543648] : [0xdc9878, 0xb47068, 0x8c5458, 0x644050, 0x483044]),
      marks: [['stone', 4, [0xf8c8a0, 0xa87070, 0x5c3c4c]], ['clod', 4, [0xe0a080, 0x8c5458, 0x483044]], ['grass', 3, [0xf0c080, 0xa87858, 0x5c4048]]],
    });
    const WOOD = [0xe0ac7c, 0xc08458, 0x98603c, 0x6c4032, 0x46282a, 0x2c1a22], cx = 55, H = 172;
    const half = (y) => {
      if (y < 26) return 17 + (26 - y) * 0.34;                              // a tall flaring crown
      if (y < 66) return 19 - Math.abs(y - 44) * 0.08;                      // the long face
      if (y < 74) return 12;
      if (y < 84) return 12 + (y - 74) * 1.9;                              // shoulders
      if (y < 132) return 31 - (y - 84) * 0.12;
      if (y < 158) return 22 + (y - 132) * 0.1;
      return 34;                                                           // the block it stands on
    };
    for (let y = 0; y < H; y++) for (let x = 0; x < 110; x++) {
      const h = half(y), d = (x - cx) / h;
      if (Math.abs(d) > 1) continue;
      let tone = 1.5 + d * 1.5 + (vnoise(x / 2.2, y / 26, 4574) - 0.5) * 1.8;
      const ax = Math.abs(x - cx);
      if (y < 26) { if (y < 3) tone = 0.5 + d; else if (y > 21) tone = 0.8 + d; else if (D.mod(x - cx, 8) < 2) tone += 1.6; }
      else if (y < 66) {
        if (y > 36 && y < 43 && ax > 4 && ax < 14) tone = y === 37 ? 5 : ax > 6 && ax < 12 ? (ax > 8 && ax < 11 && y > 38 ? 0.2 : 4.6) : 3.6;   // hollow eyes
        else if (y > 31 && y < 35 && ax > 3 && ax < 15) tone = 0.4 + d * 0.5;                                                                  // brow
        else if (ax < 3 && y > 34 && y < 51) tone = x < cx ? 0.3 : 2.9;                                                                          // nose
        else if (y > 53 && y < 56 && ax < 9) tone = 4.8;                                                                                         // shut mouth
        else if (y > 58 && ax < 13) tone += D.mod(x - cx, 4) < 1 ? 2 : 0;                                                                        // beard
        if (ax > 15) tone += 1.2;
      } else if (y < 74) tone += 1.7;
      else if (y < 132) {
        const arm = 100 + ax * 0.25;
        if (Math.abs(y - arm) < 6) tone = 0.8 + d + (Math.abs(y - arm) > 4.6 ? 2.4 : 0); else if (y > arm && ax < 24) tone += 0.7;                // folded arms
        if (ax > 23 && ax < 25 && y > 86 && y < 100) tone += 2;
        if (y > 79 && y < 86 && ax < 17) tone = D.mod(x, 5) < 2 ? 0.4 : 2.6;                                                                      // a collar
        if (y > 126) tone = 3.4;
      } else if (y < 158) tone += D.mod(x - cx, 7) < 1 ? 1.8 : 0;
      else tone = (y < 160 ? 0.4 : 1.6) + d * 1.2 + (vnoise(x / 12, y / 3, 4575) - 0.5) * 1.6;
      if (Math.abs(ax - h) < 1.3) tone = d > 0 ? 5 : 0.6;
      if (Math.abs(x - cx - 9 - Math.sin(y / 9) * 2) < 0.6 && y > 84 && y < 150) tone = 5;                                                         // the split in the timber
      idol.put(x, y + 5, pick(WOOD, tone, x, y));
    }
    return { ifar: far, iland: land, idol };
  }
  function idol(f, s, A, t, v, n) {
    f.camera(0);
    const rise = s.track('truth', n === 21 && v > 0.6 ? 1 : 0, 5);
    if (n === 20) D.overcast(f); else D.shine(f, n === 21 ? 128 : 70, n === 21 ? 206 - rise * 66 : 168, { r: n === 21 ? 27 : 17, halo: 150 });
    if (n === 20) D.drawStars(f, t, A.istars, 0.7);
    f.layer(A.ifar, 1, { x: -40, y: 118 });
    f.layer(A.iland, 1, { x: -40, y: 150 });
    D.place(f, A.idol, IX, IBASE, { tint: mixc(0xffffff, 0x5c3c54, rise) });
    const P = f.at(1);
    D.windGrass(P, t, [0, 480, 226, 268], [0xf0c080, 0xa87858], { count: 60, seed: 76, on: () => true });
    if (n === 16) {
      const go = v > 1.4;
      D.drawCast(f, s, A.mem, {
        makera: { person: 'laban', x: go ? 92 : 262, y: 240, scale: 2, dir: go ? -1 : 1, look: go ? 'down' : 'up', hold: 'hammer' },
        makerb: { person: 'bethuel', x: go ? 138 : 296, y: 250, scale: 2, dir: go ? -1 : 1, look: go ? 'down' : 'up' },
        makerc: { person: 'nahor', x: go ? 192 : 408, y: 244, scale: 2, dir: -1, look: go ? 'down' : 'up', hold: 'hammer' },
      }, { makera: 262, makerb: 296, makerc: 408 }, { walk: () => ({ pace: 30, max: 6.5 }) });
    } else {
      // the escaped of the nations: they come, and at the last turn from the wood toward the light
      const seen = n === 21 && v > 1.6;
      D.drawCrowd(f, s, A.mem, 'escaped', 13, (i) => {
        const knot = [96, 168, 226][i % 3], x = Math.round(knot + (h2(i, 4581) - 0.5) * 58), y = Math.round(224 + h2(i, 4582) * 36);
        if (n === 20 && v < 0.3) return { x: x - 190 - i * 5, y, scale: 1, dir: 1 };
        return { x, y, scale: 1, ...D.idle(t, i, n === 20 ? 1 : i % 2 ? 1 : -1), ...(seen ? { dir: x > 128 ? -1 : 1, look: 'up', hand: null } : {}) };
      }, { dur: 2 });
      D.drawCast(f, s, A.mem, {
        worshipper: { person: 'haran', x: n === 20 ? (v > 0.7 ? 288 : 240) : 272, y: 246, scale: 2, dir: seen ? -1 : 1, pose: n === 20 && v > 2.6 ? 'kneel' : 'stand', look: seen ? 'ahead' : 'up', hand: n === 20 && v > 3 ? [8, -14] : null },
      }, { worshipper: 240 }, {});
      if (n === 20) { f.light(IX - 40, 214, 100, 0.5, 1); f.light(170, 236, 110, 0.42, 1); }
    }
  }

  // ---------------------------------------------------------------- the city on its hill, and all the ends of the earth
  const flat = (x) => 1 / (1 + Math.abs((x - 352) / 156) ** 8), HILL = (x) => 206 - 72 * flat(x) + Math.sin(x / 31) * 1.5;
  const ROAD = [[-30, 252], [60, 244], [140, 232], [206, 218], [252, 200], [262, 184], [236, 172], [246, 158], [286, 146], [318, 139]];
  const road = (u) => {
    const q = clamp(u, 0, 1) * (ROAD.length - 1), i = Math.min(ROAD.length - 2, Math.floor(q)), k = q - i;
    return [mix(ROAD[i][0], ROAD[i + 1][0], k), mix(ROAD[i][1], ROAD[i + 1][1], k)];
  };
  function paintCity(k) {
    const far = k.layer(560, 100), land = k.layer(560, 270), ruin = k.layer(240, 120), town = k.layer(240, 120);
    D.paintRange(far, { ridge: D.ridge(4591, 48, 26, 110, 0.4), cols: [0xccdce4, 0xa0b8d0, 0x7c98bc, 0x6480a8], foot: 0xe8e8d4, grain: 24, light: -1, seed: 4591 });
    const way = [];
    for (let i = 0; i <= 260; i++) way.push(road(i / 260));
    D.paintLand(land, {
      top: 110, line: (x) => HILL(x - 40), seed: 4592, swell: 1.3,
      cols: (x, y) => (vnoise(x / 70 + y / 40, y / 22, 4593) > 0.54 ? [0xf0e8a4, 0xd0cc78, 0xa8b05c, 0x7c904c, 0x5c7444] : [0xd4dc8c, 0xa8bc68, 0x7c9c54, 0x5c8048, 0x446840]),
      marks: [['grass', 13, [0xf0f0ac, 0xa8b860, 0x587440]], ['stone', 2, [0xfcf4e0, 0xc4b8a4, 0x847c78]], ['grass', 0.8, [0xf4a898, 0xd06c60, 0x6c8c4c]]],
      over: (x, y) => {
        const wx = x - 40;
        let best = 99;
        for (const [px, py] of way) { const w = 2 + clamp((py - 136) / 116, 0, 1) * 9, d = Math.hypot((wx - px) / w, (y - py) / (w * 0.5)); if (d < best) best = d; }
        if (best < 1) return pick([0xfcecc4, 0xecd0a0, 0xd0ac80], 0.6 + best * 0.9 + (vnoise(x / 6, y / 3, 4594) - 0.5) * 1.2, x, y);
        // terraces of stone round the hill
        const lift = y - HILL(wx), f0 = flat(wx);
        if (lift > 8 && f0 > 0.12 && f0 < 0.985 && (lift + wx * 0.02) % 17 < 2.4 && vnoise(x / 18, y / 9, 4595) > 0.34) return pick([0xf4e4c4, 0xc8b090, 0x947c6c], 0.4 + (lift % 17) * 0.4 + h2(Math.floor(x / 4), Math.floor(y / 2)) * 0.8, x, y);
        return null;
      },
    });
    const HONEY = [0xfcecc8, 0xecc890, 0xc8986c, 0x946c58];
    D.paintTown(town, { rise: (x) => 34 * Math.exp(-(((x - 120) / 70) ** 2)), rows: 3, seed: 4596, cols: HONEY, haze: 0.2, hazeCol: 0xf8e8d0, x0: 16, x1: 208 });
    // the house of the LORD over the roofs: tall, pale, gold at the brow
    const TEMPLE = [0xfffcf0, 0xf4e8cc, 0xd4bc9c, 0xa08878];
    for (let y = 28; y < 86; y++) for (let x = 102; x < 148; x++) {
      const pillar = (x - 102) % 9, top = y < 35;
      town.put(x, y, top ? pick([0xfff0b0, 0xf4c860, 0xc08c3c], 0.4 + (y - 28) * 0.28, x, y) : pick(TEMPLE, 0.4 + (x - 102) / 30 + (pillar < 2 ? 1 : pillar === 2 ? -0.5 : 0), x, y));
    }
    town.rect(120, 52, 11, 34, 0x6c4c48);
    town.rect(119, 51, 13, 2, 0xf4c860);
    D.paintTown(town, { rise: () => 0, rows: 1, seed: 4597, cols: HONEY, haze: 0, x0: 20, x1: 202 });
    D.paintCityWall(town, 6, 234, 119, { h: 21, gap: 38, cols: HONEY, door: 68 });
    for (let x = 6; x < 234; x++) {
      const h = Math.max(0, vnoise(x / 11, 2, 4598) * 26 - 7);
      for (let y = 0; y < h; y++) ruin.put(x, 119 - y, pick([0xe4ccb0, 0xb89884, 0x8c7070, 0x5c5058], 0.7 + (h2(Math.floor(x / 6), Math.floor(y / 4)) - 0.5) * 1.2 + (y % 4 === 0 ? 0.8 : 0) + (h - y < 2 ? -0.6 : 0.3), x, y));
    }
    return { cfar: far, cland: land, ruin, town, ccloud: (() => { const L0 = k.layer(900, 70); D.paintCloud(L0, 'cumulus', 4599, CLOUD, 0.35); return L0; })(), bronze: k.layer(1, 1) };
  }
  const CLOTH = [0xf4e8d0, 0xd87c58, 0x7c9cc4, 0xe0b058, 0xa870a0, 0x78a88c, 0xc85c5c, 0xb8a488, 0xfcf8f0, 0x5c7ca8];
  // The peoples of the earth, some five hundred, small: each stands, then bows as the wave from the city passes.
  const PEOPLES = (() => {
    const list = [];
    for (let i = 0; i < 900; i++) {
      const x = h2(i, 4601) * 480, y = 190 + h2(i, 4602) ** 0.9 * 76, p = (y - 190) / 76;
      if (y < HILL(x) + 12 || vnoise(x / 34, y / 13, 4603) < 0.36) continue;
      let clear = true;
      for (let j = 0; j <= 30 && clear; j++) { const [rx, ry] = road(j / 30); if (Math.abs(x - rx) < 15 && Math.abs(y - ry) < 7) clear = false; }
      if (clear) list.push({ x: Math.round(x), y: Math.round(y), z: p > 0.55 ? 2 : 1, c: CLOTH[Math.floor(h2(i, 4604) * 10)], skin: h2(i, 4605) < 0.4 ? 0x5c3c34 : 0xa87054, come: h2(i, 4606), far: Math.hypot(x - 340, (y - 150) * 2) / 420 });
    }
    return list.sort((a, b) => a.y - b.y);
  })();
  function drawPeoples(P, t, here, bow) {
    for (const q of PEOPLES) {
      if (here < q.come) continue;
      const down = ease(bow * 2 - q.far), z = q.z, tall = Math.round(mix(4 + z * 3, 2 + z * 1.6, down)), w = z + 1, shade = mixc(q.c, 0x3c3850, 0.4), nod = down > 0.6 ? w : 0;
      P.rect(q.x + 1, q.y, w + 3, 1, 0x4c6440);
      P.rect(q.x - nod, q.y - tall, w + 1 + nod, tall, q.c);
      P.rect(q.x + w, q.y - tall, 1, tall, shade);
      P.rect(q.x - (nod ? nod + 1 : 0), q.y - tall - (nod ? 0 : z + 1), z + 1, z + 1, q.skin);
    }
  }
  function city(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, n === 14 || n === 17 ? 70 : 118, n === 17 ? 150 : n === 14 ? 118 : 96, { r: 12, halo: 130 });
    D.drift(f, t, A.ccloud, 0.1, 3, { y: 66 });
    f.layer(A.cfar, 1, { x: -40, y: 126 });
    f.layer(A.cland, 1, { x: -40, y: 110 });
    const built = s.track('built', n > 13 || v > 1 ? 1 : 0, 6);
    f.layer(A.ruin, 1, { x: 230, y: 20 });
    f.layer(A.town, 1, { x: 230, y: 20, grow: built });
    const P = f.at(1);
    D.flock(P, t, 7, 88, 0x5c6484);
    D.windGrass(P, t, [0, 480, 214, 268], [0xf0f0ac, 0xa8b860], { count: 90, seed: 77, on: () => true });
    A.lit = s.track('lit', n === 17 ? 1 : 0, 2.6);
    A.blaze = s.track('blaze', n === 25 ? 1 : n >= 22 ? 0.45 : 0, 3);
    if (n === 13 || n === 17) {
      // the captives let go, up the road and home
      const k = s.track('home', n === 13 ? (v > 0.3 ? 1 : 0) : 1.4, n === 13 ? 9 : 5);
      for (let i = 15; i >= 0; i--) {
        const end = 0.96 - i * 0.052, u = Math.min(end, k * 1.25 - i * 0.052 - 0.1), going = u < end - 0.004;
        if (u < 0.01) continue;
        const [x, y] = road(u), who = D.FOLK[i % D.FOLK.length];
        D.person(P, Math.round(x), Math.round(y), { who, dir: u > 0.55 && u < 0.67 ? -1 : 1, pose: going ? 'walk' : 'stand', frame: t * 4 + i, figure: 'crowd', hand: n === 17 && Math.sin(t * 1.6 + i * 2) > 0.2 ? [8, -20] : null, hold: i % 5 === 2 ? 'sack' : undefined });
      }
      if (n === 17) f.light(350, 118, 130, A.lit * 0.6, 1);
    }
    if (n === 14) {
      const go = v > 0.3, low = v > 5.6, x = (at) => (go ? at : at - 330), pose = low ? 'kneel' : 'stand', look = low ? 'down' : 'ahead';
      for (const [i, cx] of [34, 86].entries()) {
        const at = D.walk(s, A.mem, `beast${i}`, x(cx), { pace: 60, max: 6 });
        D.camel(D.scaled(P, at.x, 238, 1), at.x, 230 + i * 3, { dir: 1, frame: at.walking ? t * 3 : 0 });
      }
      const at = D.drawCast(f, s, A.mem, {
        sabean: { person: 'reuel', cloth: [0xe8b85c, 0xb88440, 0x785030], turban: [0xfcf0e0, 0xccb8a8], x: x(292), y: 246, scale: 2, dir: 1, pose, look },
        ethiopian: { person: 'egyptian', cloth: [0xd05c50, 0x9c3c44, 0x642838], x: x(244), y: 252, scale: 2, dir: 1, pose, look, hold: low ? undefined : 'jar' },
        cushite: { person: 'zipporah', cloth: [0x58a8a0, 0x38807c, 0x245454], x: x(196), y: 248, scale: 2, dir: 1, pose, look },
        egyptian: { person: 'egyptian', x: x(148), y: 254, scale: 2, dir: 1, pose, look, hold: low ? undefined : 'sack' },
      }, { sabean: -38, ethiopian: -86, cushite: -134, egyptian: -182 }, { walk: () => ({ pace: 60, max: 5.4 }) });
      const list = at ? ['egyptian', 'cushite', 'ethiopian', 'sabean'].map((key, i) => at[key] && [at[key].x, [254, 248, 252, 246][i] - (low ? 18 : 30)]).filter(Boolean) : [];
      for (let i = 0; i + 1 < list.length; i++) for (let u = 0; u <= 1; u += 0.045) {
        const cx = mix(list[i][0] + 6, list[i + 1][0] - 6, u), cy = mix(list[i][1], list[i + 1][1], u) + Math.sin(u * Math.PI) * 7;
        P.rect(cx, cy, 2, 1, Math.round(u * 22) % 2 ? 0xd8dce4 : 0x5c6078);
      }
    }
    if (n >= 22) {
      drawPeoples(P, t, s.track('come', v > 0.2 || n > 22 ? 1.01 : 0, 4.5), s.track('bow', n === 23 ? (v > 0.6 ? 1 : 0) : n === 24 ? 1 : 0, 5));
      if (n === 24) {
        D.drawCast(f, s, A.mem, {
          angrya: { person: 'cyrusAngry', x: v > 2 ? 58 : 84, y: 256, scale: 2, dir: v > 2 ? -1 : 1, look: v > 2 ? 'down' : 'ahead', hold: 'staff' },
          angryb: { person: 'cyrusAngry', cloth: [0x54586c, 0x3c4058, 0x282c40], x: v > 2 ? 28 : 56, y: 250, scale: 2, dir: v > 2 ? -1 : 1, look: v > 2 ? 'down' : 'ahead' },
        }, { angrya: 84, angryb: 56 }, {});
      }
      if (n >= 24) {
        const k = s.track('comers', n === 25 ? 1.5 : v > 0.3 ? 1 : 0, 8);
        for (let i = 13; i >= 0; i--) {
          const end = 0.97 - i * 0.05, u = Math.min(end, k * 1.3 - i * 0.05 - 0.1);
          if (u < 0.01) continue;
          const [x, y] = road(u), up = n === 25 && Math.sin(t * 1.5 + i * 1.7) > -0.1;
          D.person(P, Math.round(x), Math.round(y), { who: D.FOLK[(i + 3) % D.FOLK.length], dir: u > 0.55 && u < 0.67 ? -1 : 1, pose: u < end - 0.004 ? 'walk' : 'stand', frame: t * 4 + i, figure: 'crowd', hand: up ? [8, -20] : null });
        }
      }
      f.light(350, 100, 170, A.blaze * 0.7, 1);
    }
  }

  D.scene({
    id: 'cyrus',
    textArea: 'top',
    verses: {
      '45:1': 'The two leaved gates of a blue-tiled city swing open on the sunrise, and Cyrus stands in the light; two kings sink to their knees.',
      '45:2': 'The crooked road before him runs straight, and the gates of brass and their bars of iron break in pieces and fall.',
      '45:3': 'Under the earth, Cyrus comes down a stair with a torch, and a hill of hidden gold kindles in the dark.',
      '45:4': 'For Jacob’s sake he is called by name: the exiles come into the gate behind him, and Cyrus looks up.',
      '45:5': 'A belt and a sword are girded on Cyrus; the light is at his back, and he does not know it.',
      '45:6': 'The sun rises over a dry valley and a great oak, and its light runs from the east to the west.',
      '45:7': 'Light and darkness meet over the oak: one half of it stands in day, the other under the moon and stars.',
      '45:8': 'The skies pour down gold; the earth opens, and the whole valley comes up green and in flower.',
      '45:9': 'In a potter’s shed the clay twists on the wheel, striving with the potter’s hands, and is brought back true.',
      '45:10': 'A father and a mother come to the door with their newborn child, and the wheel turns on.',
      '45:11': 'The jar stands finished. The potter lifts his hand toward it, the works on his shelf shine, and children run up outside.',
      '45:12': 'The heavens are drawn out over the valley like a curtain, full of stars, and a man and a woman stand under them.',
      '45:13': 'On a ruined hill the city’s walls and roofs rise again, and the captives, let go, walk up the road home.',
      '45:14': 'Egyptian, Ethiopian and tall Sabean come over in chains with laden camels, and fall down before the city.',
      '45:15': 'Cloud closes over the sun. Israel stands beside the oak and looks up to where God hides himself.',
      '45:16': 'Red evening. The makers of a great wooden idol turn and go away together, their heads down.',
      '45:17': 'Israel comes home at dusk with hands lifted; the lamps are lit in the city, and they will not go out.',
      '45:18': 'Between the last light and the first stars, houses fill the valley: he formed it to be inhabited.',
      '45:19': 'The dark place under the earth is empty. Light falls down the stair, and the seed of Jacob go up into it.',
      '45:20': 'Night. The escaped of the nations gather by the idol; a worshipper kneels and prays to it, and it does nothing.',
      '45:21': 'The sun comes up behind them. The worshipper and all the rest turn from the wood to the light.',
      '45:22': 'From all the ends of the earth peoples fill the plain, and look toward the hill.',
      '45:23': 'Every knee bows: it goes out from the city like wind over grass, to the edges of the plain.',
      '45:24': 'More come up the road for righteousness and strength; the angry turn aside, ashamed.',
      '45:25': 'The people rise. The seed of Israel stand before the shining city with lifted hands, and glory in the LORD.',
    },
    focus: { '45:3': [140, 350], '45:6': [100, 246], '45:7': 243, '45:12': 290, '45:13': [150, 345], '45:19': 130, '45:21': [150, 300], '45:22': [150, 345], '45:23': 330, '45:24': [80, 320] },
    setup(k) {
      return { mem: {}, istars: D.makeStars(120, 520, 150), ...paintGate(k), ...paintVault(k), ...paintOak(k), ...paintShed(k), ...paintIdol(k), ...paintCity(k) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, n === 1 && v < 1 ? 'shut' : skyOf(n), where === 'gate' ? 146 : where === 'idol' ? 200 : 164, n === 1 ? 4 : 2.6);
      f.haze = 0.08;
      f.wash = 0.5;
      ({ gate, vault, oak, shed, idol, city })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      if (where === 'gate') {
        // the light the open gates let in, spreading over the floor
        const o = A.open || 0, half = 4 + o * 70;
        for (let y = FLOOR; y < 270; y++) {
          const w = half * (1 + (y - FLOOR) / 70);
          for (let x = Math.max(0, Math.round(240 - w)); x < Math.min(480, 240 + w); x++) if ((1 - Math.abs(x - 240) / w) * 1.5 * (0.35 + o * 0.5) > bayer(x, y)) f.blend(x, y, [1, 0.86, 0.56], 0.2);
        }
        if (n === 1 && o < 0.3) for (let y = LTOP; y < FLOOR; y++) f.add(240, y, 0.7, 0.55, 0.3);
        if (n === 2) D.particles(t, 0.09, 2.2, (i, age) => { const k = age / 2.2; if (v > 2) f.add(110 + h2(i, 1) * 260, 236 - h2(i, 2) * 50 * k, 0.4 * (1 - k), 0.32 * (1 - k), 0.18 * (1 - k)); });
        if (n === 4) D.shaft(f, t, 240, 236, s.track('named', v > 0.8 ? 1 : 0, 2) * 0.9, { spread: 22, lean: 0 });
        if (n === 5) D.shaft(f, t, 222, 236, 0.9, { spread: 22, lean: 0 });
      } else if (where === 'vault') {
        if (n === 3) for (let i = 0; i < 60; i++) {
          const x = 262 + h2(i, 11) * 210, y = heapTop(Math.round(x)) + 2 + h2(i, 12) * 70, g = Math.sin(t * (1.2 + h2(i, 13)) + i * 2.4);
          if (y < 246 && g > 0.8 && A.torch > 0.4) { f.add(x, y, 0.9, 0.8, 0.5); f.add(x - 1, y, 0.35, 0.3, 0.16); f.add(x + 1, y, 0.35, 0.3, 0.16); f.add(x, y - 1, 0.35, 0.3, 0.16); f.add(x, y + 1, 0.35, 0.3, 0.16); }
        }
        // day coming down the stair
        const k = n === 19 ? 0.4 + 0.6 * s.track('fallin', v > 0.6 ? 1 : 0, 3) : 0.4;
        for (let x = 62; x < 330; x++) {
          const u = (x - 62) / 268, mid = 78 + u * 150, half = 14 + u * 30;
          for (let y = Math.round(mid - half); y < mid + half && y < 262; y++) if ((1 - Math.abs(y - mid) / half) * (1 - u) ** 0.8 * k * 1.2 > bayer(x, y)) f.blend(x, y, [1, 0.88, 0.62], 0.17);
        }
        for (let i = 0; i < 22; i++) { const u = (h2(i, 21) + t * 0.012) % 1; f.add(70 + u * 220, 74 + u * 140 + Math.sin(t * 0.5 + i) * 14, 0.4 * k, 0.34 * k, 0.2 * k); }
      } else if (where === 'oak') {
        const NIGHT = [0.05, 0.07, 0.24];
        for (let x = Math.max(0, Math.floor(A.night - 50)); x < 480; x++) for (let y = 0; y < 270; y++) if (!f.isSky(x, y) && veil(A, x, y) > bayer(x, y)) f.blend(x, y, NIGHT, A.folk && Math.abs(x - A.folk[0]) < 58 && y > 150 ? 0.6 * (1 - A.folk[2] * clamp(1.35 - Math.hypot((x - A.folk[0]) / 40, (y - A.folk[1]) / 36), 0, 1)) : 0.6);
        if (A.folk && A.folk[2] > 0.02) for (let y = -34; y < 32; y++) for (let x = -42; x < 42; x++) { const g = 1 - Math.hypot(x / 42, y / 34); if (g * A.folk[2] > bayer(x + 60, y + 60)) f.add(A.folk[0] + x, A.folk[1] + y, 0.07, 0.06, 0.03); }
        if (A.lamps > 0.3) for (const [i, [x, y]] of HOUSES.entries()) {
          const g = (A.lamps - 0.3) * 1.3 * (0.85 + Math.sin(t * 3 + i * 2) * 0.1);
          for (let dy = -1; dy <= 1; dy++) for (let dx = 0; dx < 2; dx++) f.add(x - 3 + dx, y - 5 + dy, g, 0.72 * g, 0.3 * g);
          for (let j = 0; j < 40; j++) { const a = h2(j, 31) * TAU, r = h2(j, 32) * 9; f.add(x - 2 + Math.cos(a) * r, y - 4 + Math.sin(a) * r * 0.6, 0.16 * g, 0.1 * g, 0.04 * g); }
        }
        if (n === 8) {
          const k = s.track('pour', v > 0.2 ? 1 : 0, 1.6);
          for (let i = 0; i < 230 * k; i++) {
            const y = D.mod(h2(i, 41) * 270 + t * (90 + h2(i, 42) * 70), 262), x = D.mod(h2(i, 43) * 480 - y * 0.12, 480), g = 0.3 + h2(i, 44) * 0.4;
            for (let j = 0; j < 6; j++) f.blend(x + j * 0.12, y - j, [1, 0.86, 0.42], (g + 0.3) * (1 - j / 6));
          }
          D.shaft(f, t, 120, 230, k * 0.6, { spread: 34, lean: -30 });
          D.shaft(f, t, 390, 230, k * 0.6, { spread: 34, lean: 30 });
        }
      } else if (where === 'shed') {
        D.particles(t, 0.3, 6, (i, age) => { const k = Math.sin((age / 6) * Math.PI); f.add(210 + h2(i, 51) * 210 - age * 6, 90 + h2(i, 52) * 130 + Math.sin(age + i) * 5, 0.3 * k, 0.25 * k, 0.14 * k); });
      } else if (where === 'city') {
        if (A.lit > 0.02) for (let i = 0; i < 46; i++) {
          const x = 252 + h2(i, 61) * 190, y = 104 + h2(i, 62) * 24;
          if (A.lit < h2(i, 63) || f.isSky(x, y)) continue;
          const g = 0.8 + Math.sin(t * 2 + i) * 0.12;
          for (const [dx, dy, m] of [[0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1], [-1, 0, 0.35], [2, 0, 0.35], [0, -1, 0.35], [0, 2, 0.35]]) f.add(x + dx, y + dy, g * m * 0.9, g * m * 0.6, g * m * 0.2);
        }
        if (A.blaze > 0.02) {
          // beams standing out from the city
          for (let i = 0; i < 7; i++) {
            const a = -Math.PI * (0.09 + i * 0.137) + Math.sin(t * 0.13 + i) * 0.02;
            for (let r = 48; r < 330; r++) for (let w = -r * 0.07; w <= r * 0.07; w++) {
              const x = Math.round(355 + Math.cos(a) * r - Math.sin(a) * w), y = Math.round(112 + Math.sin(a) * r + Math.cos(a) * w);
              if (y >= 0 && x >= 0 && x < 480 && f.isSky(x, y) && A.blaze * (1 - r / 330) * (1.2 - Math.abs(w) / (r * 0.07)) * 0.8 > bayer(x, y)) f.blend(x, y, [1, 0.95, 0.72], 0.22);
            }
          }
        }
      }
    },
  });
})(globalThis.Diorama);
