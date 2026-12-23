// John 8. One tall pale wall in the first sun, with the shadows of men thrown up on it as large as giants, stones in their hands; and
// the shadows going away one by one. Two colossal lamps burning over the temple court by night. A mill in a cellar, turned by men in
// chains. A bare hill. Abraham at his tent, looking for a day that is not come. Its own: the shadows on the wall, which come back at the end.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const ease = (u) => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const ABE = new Set([39, 40, 53, 56, 58]);
  const placeOf = (n) => (n === 1 ? 'mount' : n <= 11 ? 'wall' : n === 28 || n === 29 ? 'hill' : n <= 30 || n === 44 ? 'lamps' : n <= 36 ? 'mill' : ABE.has(n) ? 'abraham' : 'wall');

  D.PEOPLE.lightWoman = { ...D.PEOPLE.rachel, cloth: [0xf0e0dc, 0xc49ca4, 0x80606c] };
  D.PEOPLE.lightElder = { ...D.PEOPLE.noah, cloth: [0xa8b0d0, 0x646c98, 0x3c4068] };
  D.PEOPLE.lightRuler = { ...D.PEOPLE.haran, cloth: [0xd4a08c, 0x945458, 0x58303c] };
  D.PEOPLE.lightScribe = { ...D.PEOPLE.bethuel, cloth: [0xa0bca4, 0x5c8078, 0x344c50] };
  D.PEOPLE.lightSlave = { ...D.PEOPLE.cain, cloth: [0xb09478, 0x74604f, 0x483c38] };
  const WHITE = [0xffffff, 0xd4ccd8], WHO = ['nahor', 'ruth', 'enos', 'jared', 'naomi', 'abel', 'hagar', 'lamech', 'joanna', 'cainan'];

  const SKIES = {
    before: { cols: [0x0c1434, 0x1c2c58, 0x3c5080, 0x7c7898, 0xc8a0a0], amb: [0.52, 0.56, 0.78] },
    early: { cols: [0x8c9cc0, 0xb4b0c4, 0xdcc4c0, 0xf4d8bc, 0xffe8c4], amb: [1, 0.88, 0.82] },
    late: { cols: [0x8c6c98, 0xb87c88, 0xe09c78, 0xf8bc70, 0xffd888], amb: [1, 0.74, 0.6] },
    lamps: { cols: [0x04081c, 0x0a1230, 0x141e48, 0x243060, 0x3c4470], amb: [0.32, 0.36, 0.6] },
    out: { cols: [0x020410, 0x04081a, 0x080c24, 0x0e1430, 0x181c3c], amb: [0.28, 0.32, 0.52] },
    hill: { cols: [0x343848, 0x5c5c68, 0x8c8480, 0xc4b498, 0xf4e4b8], amb: [0.56, 0.54, 0.58] },
    cellar: { cols: [0x08080c, 0x0c0c10, 0x101014, 0x141418, 0x18181c], amb: [0.62, 0.58, 0.7] },
    stars: { cols: [0x060a24, 0x10183c, 0x202c5c, 0x3c4c78, 0x6c7490], amb: [0.5, 0.52, 0.74] },
    day: { cols: [0x4c70b0, 0x949cc4, 0xe8bcac, 0xffdc98, 0xfff8c4], amb: [1, 0.9, 0.8] },
    ash: { cols: [0x343440, 0x54505c, 0x7c7070, 0xa08c80, 0xbca490], amb: [0.6, 0.56, 0.62] },
  };
  const skyOf = (n) => ({ mount: 'before', wall: n <= 11 ? 'early' : 'late', hill: 'hill', lamps: n === 44 ? 'out' : 'lamps', mill: 'cellar', abraham: n === 56 ? 'day' : n === 53 ? 'ash' : n === 58 ? 'out' : 'stars' })[placeOf(n)];

  // ---------------------------------------------------------------- over the valley, before day
  function paintMount(k) {
    const city = k.layer(560, 130), near = k.layer(560, 120), ST = [0xdcc4c8, 0xa494b0, 0x706c94, 0x4c5078, 0x343a5e];
    for (let x = 0; x < 560; x++) for (let y = Math.round(66 - 22 * Math.exp(-(((x - 300) / 170) ** 2)) + Math.sin(x / 37) * 2); y < 130; y++) city.put(x, y, pick(ST, 2.4 + (y - 60) / 34 + (vnoise(x / 8, y / 4, 1001) - 0.5) * 1.5, x, y));
    for (let x = 90; x < 480; x++) { const top = 42 - 10 * Math.exp(-(((x - 300) / 170) ** 2)) + ((x % 52) < 14 ? -9 : (x % 8) < 5 ? -2 : 0); for (let y = Math.round(top); y < 62; y++) city.put(x, y, pick(ST, 0.8 + (x % 52 < 14 ? (x % 52) / 9 : 1) + (y - top) / 24 + ((y + (x >> 4)) % 6 === 0 ? 0.6 : 0), x, y)); }
    for (let y = 2; y < 40; y++) for (let x = 268; x < 330; x++) { const u = Math.abs(x - 299); if (y < (u < 13 ? 3 : u < 26 ? 18 : 28)) continue; city.put(x, y, u < 4 && y > 14 ? 0x4c4068 : pick([0xf8e8dc, 0xc8b8c8, 0x948cac], (x - 268) / 26, x, y)); }
    D.paintLand(near, { top: 150, line: (x) => 214 - 26 * Math.exp(-(((x - 150) / 130) ** 2)) + Math.sin(x / 27) * 2, bottom: 272, seed: 1002, cols: [0x6c8088, 0x44606c, 0x2c4456, 0x1c3044, 0x142236], marks: [['grass', 12, [0x94a8a4, 0x4c6c74, 0x1c3448]], ['stone', 2, [0xb8b4c0, 0x6c7488, 0x343c54]]] });
    return { city, near, tree: D.paintPlant(k, 'oak', 1003, 1.5, [0x7c9894, 0x4c6c74, 0x304c5c, 0x203448, 0x14243a]) };
  }
  function mount(f, s, A, t, v) {
    const G = A.mount; f.camera(0); D.drawStars(f, t, A.stars, 0.5);
    f.layer(G.city, 0.4, { x: -40, y: 92 }); f.layer(G.near, 1, { x: -40, y: 150 });
    D.place(f, G.tree, 74, 218 + 4);
    D.drawCast(f, s, A.mem, { ojesus: { person: 'jesus', scale: 2, x: v < 0.3 ? 300 : 186, y: 222, dir: v > 3.4 ? 1 : -1, pose: v > 3.8 ? 'sit' : 'stand', look: v > 4.6 ? 'up' : 'ahead' } }, { ojesus: 300 }, { walk: () => ({ pace: 34, max: 4 }) });
    f.light(190, 190, 60, 0.5, 1);
  }

  // ---------------------------------------------------------------- the wall
  const BASE = 204;
  function paintWall(k) {
    const L = k.layer(480, 270), ST = [0xfff8ec, 0xfcecd4, 0xf0d8bc, 0xd8b8a4, 0xb49494, 0x8c7484];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      if (y < BASE) { const c = Math.floor((y + 9) / 27), w = 74 + (c % 3) * 22, xx = x + h2(c, 1011) * 90, ed = Math.min(D.mod(y + 9, 27), 27 - D.mod(y + 9, 27), D.mod(xx, w), w - D.mod(xx, w)); L.put(x, y, pick(ST, 1.4 + (h2(Math.floor(xx / w), c + 1012) - 0.5) * 0.7 + (ed < 1 ? 1 : ed < 3 ? 0.2 : 0) + (vnoise(x / 24, y / 12, 1013) - 0.5) * 0.7 + (vnoise(x / 3, y / 3, 1014) - 0.5) * 0.5 + Math.abs(x - 230) / 420 + (90 - y) / 170 + (y > BASE - 4 ? 1.2 : 0), x, y)); }
      else { const p = (y - BASE) / 66; L.put(x, y, pick([0xfff0d4, 0xf4d8b4, 0xdcb494, 0xb88c80, 0x8c6870], 0.9 + p * 0.9 + (vnoise(x / (10 + p * 24), y / (3 + p * 4), 1015) - 0.5) * 1.5 + (h2(x, y) > 0.95 ? 1.2 : 0), x, y)); }
    }
    for (let i = 0; i < 26; i++) { const x = h2(i, 1016) * 480, y = BASE - 1 - h2(i, 1017) * 2; for (let j = 0; j < 4 + h2(i, 1018) * 8; j++) L.put(x + Math.sin(j) * 1.4 + (h2(i, j) - 0.5) * 3, y - j, j % 2 ? 0x8ca068 : 0x5c7c58); }
    return L;
  }
  // a shadow thrown up on the wall: a robed figure H tall, standing on the foot of it. arm: 0 down, 1 held out, 2 raised; woman: long hair
  function shade(f, L, x, H, dir, show, arm, o) {
    if (show <= 0.02) return;
    o = o || {};
    const P = f.at(1, { reveal: show, shadow: false }), foot = BASE - 1, lean = o.lean || 0, sit = o.sit || 0;
    const dark = (a, b, soft) => { a = Math.round(a); b = Math.round(b); if (b < 0 || b >= BASE || a < 0 || a > 479 || (soft && bayer(a, b) > 0.5)) return; const q = (b * 480 + a) * 3; P.put(a, b, [L.alb[q] * 0.5, L.alb[q + 1] * 0.43, L.alb[q + 2] * 0.66]); };
    const at = (u) => x + lean * u * H * 0.12;
    for (let j = 0; j < H; j++) {
      const u = j / H, y = foot - j; let w = 0;
      if (u < 0.8) { const hem = 0.135 + 0.03 * Math.sin(u * 40 + x) * (u < 0.1 ? 1 : 0); w = u < 0.1 ? hem : u < 0.52 ? lerp(hem, 0.092, (u - 0.1) / 0.42) : u < 0.74 ? lerp(0.092, 0.128, (u - 0.52) / 0.22) : lerp(0.128, 0.045, ((u - 0.74) / 0.06) ** 1.6); if (sit) w += 0.1 * clamp(1 - u * 2.4, 0, 1); }
      else if (u < 0.835) w = 0.036;
      const hy = (u - 0.912) / 0.088; if (Math.abs(hy) < 1) w = Math.max(w, Math.sqrt(1 - hy * hy) * (o.cloth === false ? 0.056 : 0.066));
      const back = o.woman ? (u > 0.52 && u < 0.95 ? 0.095 : 0) : o.cloth === false ? 0 : u > 0.76 && u < 0.9 ? 0.074 : 0, face = Math.abs(u - 0.9) < 0.016 ? 0.012 : 0, beard = !o.woman && u > 0.82 && u < 0.875 ? 0.05 : 0;
      const l = Math.max(w, back) * H, r = Math.max(w + face, beard) * H, c = at(u);
      for (let d = -l - 1; d <= r + 1; d++) dark(c + dir * d, y, d < -l + 0.6 || d > r - 0.6);
    }
    const a0 = lerp(0.9, arm > 1 ? -1.45 : 0, Math.min(1, arm)), up = clamp(arm - 1, 0, 1), sx = at(0.72) + dir * H * 0.07, sy = foot - H * 0.73, a1 = lerp(a0, -0.35, up), a2 = lerp(a0 - 0.12, -1.9, up), ex = sx + dir * Math.cos(a1) * H * 0.16, ey = sy + Math.sin(a1) * H * 0.16, hx = ex + dir * Math.cos(a2) * H * 0.19, hy = ey + Math.sin(a2) * H * 0.19;
    const limb = (xa, ya, xb, yb, wa, wb) => { const m = Math.hypot(xb - xa, yb - ya); for (let i = 0; i <= m; i += 0.6) { const u = i / m, w = lerp(wa, wb, u); for (let p = -w; p <= w; p += 0.8) for (let q = -w; q <= w; q += 0.8) if (p * p + q * q <= w * w) dark(lerp(xa, xb, u) + p, lerp(ya, yb, u) + q); } };
    if (arm > 0.05) { limb(sx, sy, ex, ey, H * 0.042, H * 0.034); limb(ex, ey, hx, hy, H * 0.036, H * 0.02); if (arm > 0.5) for (let j = 0; j < H * 0.12; j++) { const u = j / (H * 0.12); for (let p = 0; p < H * 0.1 * (1 - u); p++) dark(ex - dir * H * 0.03 + dir * p * 0.7, ey + j); } }
    if (o.stone) limb(hx + dir * H * 0.012, hy - H * 0.028, hx + dir * H * 0.03, hy - H * 0.034, H * 0.046, H * 0.042);
  }
  const CAST = [[92, 150], [398, 168], [44, 178], [446, 140], [130, 128], [352, 134], [6, 132]]; // each man's shadow: where, how tall
  const rock = (Q, x, y) => { Q.ellipse(x, y - 2, 4, 3, 0x9c8c94); Q.ellipse(x - 1, y - 3, 2.4, 1.4, 0xe0d4d0); };
  const MEN = [['lightElder', 60, 240, 1], ['lightRuler', 398, 238, -1], ['lightElder', 96, 250, 1], ['lightScribe', 432, 250, -1], ['lightRuler', 30, 252, 1], ['nahor', 364, 248, -1], ['jared', 128, 240, 1]];
  function wall(f, s, A, t, v, n) {
    const L = A.wall, P = f.at(1), two = { scale: 2 }, cast = {}, early = n <= 11;
    f.camera(0); f.layer(L, 1);
    A.wallTint = early;
    f.light(236, 210, 170, early ? 0.16 : 0.1, 1);
    if (n === 2) {
      cast.wjesus = { ...two, person: 'jesus', x: v < 0.3 ? 420 : 270, y: 236, dir: -1, pose: v > 3 ? 'sit' : 'stand', hand: v > 3.4 ? [8, -14] : null };
      [[72, 244], [104, 236], [136, 250], [168, 240], [202, 252], [350, 244], [384, 236]].forEach(([x, y], i) => { cast[`p${i}`] = { ...two, person: WHO[i], figure: 'crowd', x: v < 0.3 ? (x < 270 ? x - 90 : x + 90) : x, y, dir: x < 270 ? 1 : -1, pose: v > 3.4 + i * 0.15 ? 'sit' : 'stand' }; shade(f, L, x + 14, 44 + (i % 3) * 9, x < 270 ? 1 : -1, clamp((v - 2 - i * 0.2) / 1.5, 0, 1), 0, { sit: 1, woman: i % 3 === 1 }); });
      shade(f, L, 292, 66, -1, clamp((v - 1.6) / 1.4, 0, 1), v > 3.4 ? 1 : 0, { sit: 1, cloth: false });
    } else if (early) {
      const stoop = n === 6 ? v > 1.2 : n === 8 || (n === 9 && v < 7) || (n === 7 && v < 0.6), J = 282;
      cast.wjesus = { ...two, person: 'jesus', x: J, y: 240, dir: -1, pose: stoop ? 'kneel' : n === 3 || n === 4 || n === 5 || n === 6 ? 'sit' : 'stand', look: stoop ? 'down' : 'ahead', hand: stoop ? [8, -1 + (Math.sin(t * 4) > 0 ? 1 : 0)] : n === 7 && v > 1.2 ? [9, -17] : n === 10 && v > 1 ? [8, -15] : n === 11 && v > 1.4 ? [9, -18] : null };
      const free = n >= 10; cast.lightWoman = { ...two, x: n === 3 && v < 0.3 ? 150 : n === 11 && v > 3 ? 150 : 220, y: 238, dir: free ? (n === 11 && v > 3 ? -1 : 1) : -1, look: n < 10 ? 'down' : n === 10 ? 'up' : 'ahead', hand: n < 10 ? [4, -15] : null, pose: n <= 5 && n > 3 ? 'stand' : 'stand' };
      // what he wrote
      const wrote = n === 6 ? clamp((v - 1.6) / 6, 0, 0.5) : n === 7 ? 0.5 : n === 8 ? 0.5 + clamp((v - 0.6) / 6, 0, 0.5) : n >= 9 ? 1 : 0;
      for (let i = 0; i < 46 * wrote; i++) { const row = Math.floor(i / 16), x = 262 - (i % 16) * 5.4 + row * 5, y = 247 + row * 6; for (let j = 0; j < 4; j++) P.put(x + (h2(i, j) - 0.5) * 4, y + (h2(i, j + 9) - 0.5) * 3.6, 0x8c6870); P.put(x, y + 2, 0xfffaf0); }
      const gone = (i) => (n < 9 ? 0 : n > 9 ? 1 : clamp((v - 0.8 - i * 0.8) / 0.5, 0, 1));
      MEN.forEach(([w, x, y, d], i) => {
        const go = gone(i), in3 = n === 3 && v < 0.3, arm = n === 5 ? [6, -22] : n === 4 && i % 3 === 1 ? [9, -17] : [7, -13], off = d > 0 ? x - 190 : x + 190;
        if (n < 10) { cast[`a${i}`] = { ...two, person: w, x: go > 0 ? off : in3 ? off : x, y, dir: go > 0 ? -d : d, look: go > 0 || (n === 8 && i % 2) ? 'down' : 'ahead', hand: go > 0 ? null : (n >= 7 && n !== 5 ? [5, -9] : arm), held: go > 0 || (n >= 4 && i % 3 === 1 && n === 4) ? undefined : rock }; if (i < 5) cast[`a${i}`].turban = WHITE; }
        const [sx, H] = CAST[i], show = (n === 3 ? clamp((v - 1.4) / 1.4, 0, 1) : 1) * (1 - go), lift = s.track(`lift${i}`, n === 5 ? 2 : n === 4 && i % 3 === 1 ? 1 : n >= 7 ? 0.12 : 0.6, 0.9);
        shade(f, L, sx - d * go * 60, H, go > 0 ? -d : d, show, go > 0 ? 0 : lift, { stone: go < 0.1, lean: d * 0.3 });
      });
      shade(f, L, n === 11 && v > 3 ? 206 - (v - 3) * 14 : 206, free ? 76 : 62, free && !(n === 11 && v > 3) ? 1 : -1, n === 11 ? 1 - clamp((v - 5) / 2, 0, 1) * 0.6 : 1, 0, { woman: true, cloth: false });
      shade(f, L, 298, stoop ? 44 : n < 7 ? 58 : 86, -1, 1, n === 11 && v > 1.4 ? 1 : 0, { cloth: false, sit: n < 7 || stoop ? 1 : 0 });
      f.light(250, 210, 70, free ? 0.5 : 0.2, 1);
    } else {
      // late in the day, and the argument going on; the shadows lean the other way
      const J = 236, H = { 37: [6, -12], 38: [6, -21], 41: [8, -14], 42: [8, -16], 43: [7, -13], 45: [4, -15], 46: [8, -16], 47: [6, -21], 49: [4, -14], 50: [6, -21], 51: [9, -17], 54: [6, -22], 55: [4, -15] };
      const through = n === 59 ? clamp((v - 2.4) / 4, 0, 1) : 0, jx = n === 59 && v > 2.4 ? 470 : J;
      cast.wjesus = { ...two, person: 'jesus', x: jx, y: 244, dir: n === 59 && v > 2.4 ? 1 : [37, 43, 46, 49].includes(n) ? 1 : -1, look: n === 38 || n === 54 || n === 50 ? 'up' : 'ahead', hand: v > 0.6 && H[n] ? H[n] : null, fade: 0.8 };
      if (n === 59 && v > 6) delete cast.wjesus;
      MEN.forEach(([w, x, y, d], i) => {
        const hot = n === 59 ? v > 0.6 + i * 0.12 : [41, 48, 52, 57].includes(n) && (i + n) % 3 !== 0 && v > 0.6 + (i % 3) * 0.4, arm = n === 59 ? (hot ? [6, -23] : [5, -4]) : hot ? [8, -19] : i % 3 === n % 3 ? [6, -14] : null, late = n === 59 && through > 0.4;
        const talk = [43, 47, 55].includes(n) && i % 2 ? -d : late ? (x < 236 ? 1 : i % 2 ? 1 : -1) : d;
        cast[`a${i}`] = { ...two, person: w, x: x + (n === 59 ? d * 24 : 0), y, dir: talk, look: n === 45 || n === 46 || n === 47 ? 'down' : late ? 'ahead' : 'ahead', hand: arm, held: n === 59 && hot && !late ? rock : undefined }; if (i < 5) cast[`a${i}`].turban = WHITE;
        const [sx, H] = CAST[i]; shade(f, L, sx + (n === 59 ? d * 14 : -8), H * (n === 59 ? 1.06 : 0.86), talk, 1, s.track(`late${i}`, n === 59 ? (late ? 0.3 : hot ? 2 : 0) : hot ? 1.5 : arm ? 0.8 : 0, 0.7), { stone: n === 59 && hot && !late, lean: d * 0.3 });
      });
      if (n !== 59) { shade(f, L, J - 22, 82, cast.wjesus.dir, 1, 0, { cloth: false }); }
      f.light(n === 59 ? lerp(J, 470, through) : J, 208, 74, 0.5 + (n === 54 || n === 51 ? clamp(v / 2, 0, 1) * 0.5 : 0), 1);
    }
    const starts = { wjesus: early ? (n === 2 ? 420 : 270) : 236, lightWoman: 150, ...Object.fromEntries(MEN.map(([, x, , d], i) => [`a${i}`, early ? (d > 0 ? x - 190 : x + 190) : x])), ...Object.fromEntries([72, 104, 136, 168, 202, 350, 384].map((x, i) => [`p${i}`, x < 270 ? x - 90 : x + 90])) };
    D.drawCast(f, s, A.mem, cast, starts, { fade: 0.7, walk: () => ({ pace: 44, max: 4 }) });
  }

  // ---------------------------------------------------------------- the lamps of the feast
  const STAND = [104, 376];
  function paintLampCourt(k) {
    const back = k.layer(560, 270), st = k.layer(120, 200), ST = [0xf0dcc0, 0xb8a4a8, 0x7c7c98, 0x545c84, 0x3a426a, 0x262c4e, 0x181c38];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 560; x++) {
      const sx = x - 40; if (y < 112) continue;
      if (y < 196) { const u = D.mod(sx + 24, 48) - 24, au = Math.abs(u), arch = y < 146 ? Math.hypot(u / 17, (y - 146) / 17) : au / 17; if (y < 122) L0(back, x, y, ST, 2.2 + (y < 115 ? -1 : 0) + (y > 119 ? 1 : 0)); else if (arch < 1) L0(back, x, y, ST, 5.6 - (y - 130) / 70); else L0(back, x, y, ST, 3.3 + (arch < 1.2 ? -0.6 : 0) + u / 60 + (y % 13 === 0 ? 0.5 : 0) + (vnoise(x / 6, y / 4, 1021) - 0.5) * 0.7); continue; }
      const p = (y - 196) / 74, wx = (sx - 240) / (0.5 + p), wz = Math.sqrt(p) * 6, tile = (Math.floor(wx / 44 + 40) + Math.floor(wz)) % 2; L0(back, x, y, ST, 2 + tile * 0.9 + (D.mod(wx, 44) < 1.4 || wz % 1 < 0.06 ? 0.6 : 0) + (vnoise(x / 20, y / 3, 1022) - 0.5) * 0.9);
    }
    // a stand as tall as a house: stepped foot, fluted shaft with three collars, four bowls on a crossing
    const GD = [0xfff8c4, 0xf8d470, 0xd8a040, 0xa06c34, 0x68442c, 0x402c28];
    for (let y = 0; y < 200; y++) for (let x = 0; x < 120; x++) { const d = x - 60, ad = Math.abs(d); let hw = 0; if (y > 190) hw = 30; else if (y > 182) hw = 23; else if (y > 174) hw = 16; else if (y > 34) { hw = 5 + (y - 34) * 0.018; for (const c of [66, 110, 154]) hw += 6 * Math.exp(-(((y - c) / 5) ** 2)); } if (ad <= hw && hw) st.put(x, y, pick(GD, 1.6 + d / hw * 1.7 + (y < 174 && hw < 9 ? Math.cos(d * 2) * 0.4 : 0) + (y === 182 || y === 190 || y === 174 ? 1 : 0) + (y === 183 || y === 191 || y === 175 ? -1.4 : 0), x, y)); }
    for (let i = 0; i <= 80; i++) { const u = i / 40 - 1, x = 60 + u * 44, y = 38 - (Math.abs(u) ** 2.4) * 10; for (let j = 0; j < 5; j++) st.put(x, y + j, pick(GD, 0.8 + j / 1.8, x, j)); }
    for (const bx of [16, 45, 75, 104]) for (let y = 0; y < 13; y++) { const hw = 13 * Math.sqrt(1 - (y / 13.5) ** 2); for (let d = -hw; d <= hw; d++) st.put(bx + d, 17 + y, pick(GD, 0.4 + y / 5 + (d / 13 + 0.3) * 0.9 + (y === 2 ? 1 : 0), Math.round(bx + d), y)); }
    return { back, st };
  }
  const L0 = (L, x, y, c, tone) => L.put(x, y, pick(c, tone, x, y));
  const COURT = Array.from({ length: 34 }, (_, i) => { const l = i % 2, u = h2(i, 1023); return { i, x: Math.round(l ? 14 + u * 176 : 292 + u * 176), y: Math.round(204 + h2(i, 1024) * 26) }; }).sort((a, b) => a.y - b.y);
  function lamps(f, s, A, t, v, n) {
    const G = A.lamps, P = f.at(1), two = { scale: 2 }, cast = {}, X = 240;
    const burn = s.track('burn', n === 12 ? (v < 0.6 ? 0.5 : 1.15) : n === 44 ? 0.12 : n === 21 || n === 24 ? 0.5 : 1, n === 12 ? 3 : 2.4), own = s.track('own', n === 12 ? 1 : n === 44 ? 0.9 : n === 18 || n === 25 || n === 30 ? 0.9 : 0.55, 2.4);
    f.camera(0); D.drawStars(f, t, A.stars, 1);
    f.layer(G.back, 1, { x: -40 });
    STAND.forEach((x, q) => { D.place(f, G.st, x, 216, { flat: true }); const top = 216 - 199 + 17; [16, 45, 75, 104].forEach((bx, i) => D.fire(P, t + i * 1.7 + q * 4, x - 60 + bx, top, 8, Math.round((i % 3 ? 27 : 22) * burn) + 2, 1)); f.light(x, top + 60, 290, 1.25 * burn * (0.96 + 0.04 * Math.sin(t * 6 + q)), 1); f.light(x, 214, 130, 0.7 * burn, 1); });
    COURT.forEach((q) => { const side = q.x < X ? 1 : -1, stir = [13, 19, 22, 25, 27].includes(n), T = D.idle(t, q.i, side), fl = n === 12 && v > 1.6; D.person(P, q.x, q.y, { who: WHO[q.i % 10], figure: 'crowd', ...T, dir: stir && q.i % 3 === 0 ? -side : side, look: n === 23 ? 'up' : n === 21 || n === 24 ? 'down' : 'ahead', hand: n === 30 && q.i % 2 && v > 0.6 ? [6, -16] : stir && Math.sin(v * 2.2 + q.i) > 0.5 ? [6, -15] : null }); });
    const H = { 12: [9, -16], 14: [4, -15], 15: [7, -12], 16: [6, -21], 17: [6, -18], 18: [4, -15], 19: [6, -21], 21: [8, -15], 23: [6, -22], 24: [6, -13], 25: [4, -15], 26: [6, -20], 44: [9, -17] };
    cast.ljesus = { ...two, person: 'jesus', x: X, y: 244, dir: [14, 17, 19, 23, 26].includes(n) ? 1 : -1, look: n === 16 || n === 26 ? 'up' : 'ahead', hand: v > 0.6 && H[n] ? H[n] : null };
    [['lightRuler', 150, 246, 1], ['lightElder', 118, 254, 1], ['lightScribe', 330, 246, -1], ['lightElder', 362, 254, -1]].forEach(([w, x, y, d], i) => { if (n === 12) return; const back = n === 44 || (n === 20 && i % 2 === 0); cast[`l${i}`] = { ...two, person: w, turban: WHITE, x: x - (n === 20 && i < 2 ? -30 : 0), y, dir: back ? (n === 20 ? d : -d) : (n === 22 || n === 27) && i % 2 ? -d : d, look: n === 20 || n === 44 || n === 21 ? 'down' : 'ahead', hand: (n === 13 && i < 2) || (n === 19 && i > 1) || (n === 22 && i === 1) || (n === 25 && i === 0) ? (v > 0.6 ? [8, -17] : null) : n === 27 && i % 2 === 0 ? [3, -18] : null }; });
    f.warmColor = [1, 0.86, 0.6]; f.light(X, 208, 100, own, 1); f.light(130, 214, 60, 0.35, 1); f.light(346, 214, 60, 0.35, 1);
    D.drawCast(f, s, A.mem, cast, { ljesus: X, l0: 40, l1: 10, l2: 440, l3: 470 }, { fade: 0.8, walk: () => ({ pace: 44, max: 3 }) });
    A.own = own; A.burn = burn;
  }

  // ---------------------------------------------------------------- when ye have lifted up the Son of man
  const KNOLL = (x) => 214 - 70 * Math.exp(-(Math.abs((x - 250) / 120) ** 2.1)) + Math.sin(x / 17) * 1.6 + (vnoise(x / 7, 1, 1031) - 0.5) * 5;
  function paintHill(k) {
    const L = k.layer(560, 160), RK = [0xc8b498, 0x847870, 0x5c5860, 0x40404f, 0x2c2e40, 0x1e2032];
    for (let x = 0; x < 560; x++) for (let y = Math.round(KNOLL(x - 40)); y < 270; y++) { const d = y - KNOLL(x - 40), seam = Math.sin((y + Math.sin(x / 34) * 9) / 5.5); L.put(x, y - 110, pick(RK, (d < 2 ? 0.4 : 2.6) + d / 60 + (vnoise(x / 9, y / 5, 1032) - 0.5) * 2 + (seam > 0.86 ? 0.8 : 0), x, y)); }
    return L;
  }
  function hill(f, s, A, t, v, n) {
    const P = f.at(1), top = Math.round(KNOLL(250)) + 4; f.camera(0);
    const k = n === 29 ? 1 : 0.4 + 0.3 * clamp(v / 4, 0, 1);
    D.shine(f, 250, 96, { r: 12, halo: 130 + Math.round(k * 110), veil: 0.4 - k * 0.3 });
    D.drift(f, t, A.bars, 0.05, 4, { y: 20 });
    f.layer(A.hill, 1, { x: -40, y: 110 });
    P.rect(248, top - 74, 6, 74, 0x34283a); P.rect(248, top - 74, 1, 74, 0xc49c80); P.rect(226, top - 60, 50, 5, 0x34283a); P.rect(226, top - 60, 50, 1, 0xc49c80);
    [['ruth', 176], ['marymother', 196], ['john', 208], ['nahor', 312], ['jared', 332]].forEach(([w, x], i) => D.person(P, x, Math.round(KNOLL(x)) + 5, { who: w, dir: x < 250 ? 1 : -1, look: 'up', hand: i === 3 && v > 1.4 ? [5, -16] : null, blink: (t + i) % 4 < 0.1, figure: 'crowd' }));
    f.light(250, top - 50, 120, k * 0.9, 1);
  }

  // ---------------------------------------------------------------- the mill
  function paintMill(k) {
    const L = k.layer(480, 270), stone = k.layer(120, 130), ST = [0xf0d8b0, 0xb89c8c, 0x7c7078, 0x565264, 0x3c3c52, 0x282a40, 0x1a1c2e, 0x10121f];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const vault = 206 - Math.sqrt(Math.max(0, 1 - ((x - 210) / 290) ** 2)) * 186, d = Math.hypot((x - 420) / 1.2, y - 60);
      if (y > 198) { const p = (y - 198) / 72, e = Math.hypot((x - 210) / 150, (y - 232) / 30); L.put(x, y, pick(ST, 3.4 + p * 0.8 + (vnoise(x / 9, y / 4, 1041) - 0.5) * 1.6 + (Math.abs(e - 1) < 0.1 ? -1.1 : 0) + clamp((x - 330) / -160, 0, 1) * 1, x, y)); continue; }
      if (x > 384 && x < 456 && y > 34 && y < 200) { const st = Math.floor((y - 92) / 12); if (y < 92) { L.put(x, y, 0xfff4d4); continue; } L.put(x, y, pick([0xfff0c8, 0xf0cc98, 0xc09078, 0x805c60, 0x504050], (D.mod(y - 92, 12) < 3 ? 0.3 : 1.6) + st * 0.3, x, y)); continue; }
      const c = Math.floor(y / 16), xx = x + h2(c, 1042) * 40; L.put(x, y, pick(ST, 3.6 + clamp(d / 190, 0, 1.6) * 1.7 + (h2(Math.floor(xx / 32), c + 1043) - 0.5) * 1.1 + (y % 16 < 1 || xx % 32 < 1 ? 0.7 : 0) + (y < vault ? 1.2 : 0), x, y));
    }
    for (let y = 0; y < 130; y++) { const u = y / 130, hw = u < 0.08 ? 40 : u < 0.5 ? 46 - Math.sin((u - 0.08) / 0.42 * 1.57) * 26 : u < 0.8 ? 20 + ((u - 0.5) / 0.3) ** 1.6 * 28 : u < 0.86 ? 58 : 54; for (let d = -hw; d <= hw; d++) stone.put(60 + d, y, pick(ST, 1.6 - d / hw * 1.7 + (vnoise((d + 60) / 5, y / 4, 1044) - 0.5) * 1.5 + (y < 3 || (y > 104 && y < 107) ? -1.2 : 0) + (u > 0.8 ? 0.4 : 0), Math.round(60 + d), y)); }
    return { L, stone };
  }
  function mill(f, s, A, t, v, n) {
    const G = A.mill, P = f.at(1), CX = 210, CY = 232, open = s.track('open', n === 31 ? 0.35 : n === 32 || n === 36 ? 1.15 : n === 33 ? 0.4 : n === 34 ? 0.2 : 0.6, 2.4);
    f.camera(0); D.overcast(f); f.layer(G.L, 1); f.warmColor = [1, 0.9, 0.7]; f.light(420, 80, 190, open, 1); f.light(330, 190, 150, open * 0.5, 1); f.light(CX, 190, 150, 0.6, 1);
    const stop = n === 36 || n === 32 ? 1 : 0, spin = s.track('spin', stop ? 0 : 1, 1.4); A.ang = (A.ang || 0); const turn = n === 34 || n === 33 || n === 31 || n === 35 ? t * 0.5 : 4.4;
    const freed = n === 36 ? clamp((v - 1) / 0.6, 0, 1) : 0, base = n === 36 || n === 32 ? 0.9 : D.mod(turn, 6.283);
    const men = [0, 1].map((i) => { const a = base + i * Math.PI; return { i, a, x: CX + Math.cos(a) * 104, y: CY + Math.sin(a) * 23, dir: Math.sin(a) > 0 ? -1 : 1 }; });
    const beam = (m) => { const y0 = CY - 34, y1 = m.y - 28; for (let u = 0.1; u <= 1; u += 0.004) { const x = lerp(CX, m.x + m.dir * 10, u), y = lerp(y0, y1, u); P.put(x, y, 0xb88c6c); P.put(x, y + 1, 0x7c5c54); P.put(x, y + 2, 0x7c5c54); P.put(x, y + 3, 0x443440); } };
    const chain = (m) => { if (freed >= 1) { for (let j = 0; j < 14; j++) P.rect(m.x - 12 + j * 2, m.y + 2 + (j % 3), 2, 1, j % 2 ? 0xc4c0c8 : 0x7c7c90); return; } for (let j = 0; j < 22; j++) { const u = j / 21, x = lerp(m.x, CX + Math.cos(m.a) * 50, u), y = lerp(m.y - 2, CY + Math.sin(m.a) * 12, u) + Math.sin(u * 3.14) * 5; P.rect(x, y, 2, 1, j % 2 ? 0xd8d4d8 : 0x7c7c90); } };
    const man = (m) => { if (n === 36 && m.i === 0 && v > 1.8) return; chain(m); D.person(D.scaled(P, Math.round(m.x), Math.round(m.y), 2), Math.round(m.x), Math.round(m.y), { who: m.i ? 'lamech' : 'lightSlave', figure: 'crowd', cloth: [0xb09478, 0x74604f, 0x483c38], dir: m.dir, pose: spin > 0.4 ? 'walk' : 'stand', frame: t * 3 + m.i, look: n === 32 || n === 36 ? 'up' : 'down', hand: n === 32 && v > 1 ? [7, -18] : [7, -14], blink: (t + m.i) % 4 < 0.1 }); f.light(m.x, m.y - 26, 44, 0.45, 1); };
    men.filter((m) => m.y < CY).forEach((m) => { beam(m); man(m); });
    P.shadow(CX, CY + 10, 60, 30); f.layer(G.stone, 1, { x: CX - 60, y: CY - 116 });
    men.filter((m) => m.y >= CY).forEach((m) => { beam(m); man(m); });
    const cast = {};
    if (n === 31 || n === 32) cast.mjesus = { scale: 2, person: 'jesus', x: 372, y: 236, dir: -1, hand: v > 0.6 ? [8, n === 32 ? -18 : -14] : null };
    if (n === 33) [['lightElder', 380, 238], ['lightRuler', 414, 244], ['nahor', 446, 236]].forEach(([w, x, y], i) => { cast[`e${i}`] = { scale: 2, person: w, x, y, dir: -1, hand: i < 2 && v > 0.6 + i * 0.5 ? [5, -21] : null }; if (i < 2) cast[`e${i}`].turban = WHITE; });
    if (n === 35) { cast.mson = { scale: 2, person: 'samuel', x: 392, y: 236, dir: -1, look: 'ahead', hand: null }; cast.mserv = { scale: 2, person: 'lightSlave', x: v < 0.8 ? 350 : 300, y: 244, dir: -1, look: 'down', hold: 'sack' }; }
    if (n === 36) { cast.mjesus = { scale: 2, person: 'jesus', x: 340, y: 238, dir: -1, hand: v < 2.4 ? [9, -13] : null }; if (v > 1.8) cast.mfree = { scale: 2, person: 'lightSlave', cloth: [0xffffff, 0xe8dcd4, 0xa898a4], x: v < 2 ? men[0].x : 398, y: 244, dir: 1, look: 'up' }; }
    f.light(cast.mjesus ? cast.mjesus.x : 372, 204, 70, 0.6, 1);
    D.drawCast(f, s, A.mem, cast, { mjesus: 400, e0: 400, e1: 436, e2: 470, mson: 392, mserv: 350, mfree: 275 }, { fade: 0.5, walk: () => ({ pace: 40, max: 4 }) });
    A.open = open;
  }

  // ---------------------------------------------------------------- Abraham
  const RISE = (x) => 214 - 20 * Math.exp(-(((x - 130) / 120) ** 2)) + 14 * clamp((x - 300) / 180, 0, 1) + Math.sin(x / 24) * 1.5;
  function paintAbe(k) {
    const far = k.layer(600, 140), land = k.layer(560, 110), heap = k.layer(110, 60);
    D.paintRange(far, { ridge: D.ridge(1051, 48, 20, 140, 0.4), cols: [0xd4c0b8, 0xa49cb0, 0x807ca0, 0x646490], grain: 26, seed: 1051, light: 1, foot: 0xecd8c0 });
    D.paintLand(land, { top: 160, line: (x) => RISE(x - 40), bottom: 272, seed: 1052, swell: 1.2, cols: (x, y) => (vnoise(x / 50, y / 12, 1053) > 0.6 ? [0xf0d8a8, 0xccac84, 0x9c8070, 0x6c5c60] : [0xd8d890, 0xa4b06c, 0x708458, 0x4c6450, 0x344c48]), marks: [['grass', 12, [0xf0ecA8, 0xa0ac64, 0x506850]], ['stone', 2, [0xfcf4e4, 0xb8aca4, 0x6c6870]]] });
    for (let i = 0; i < 90; i++) { const u = h2(i, 1054) * 2 - 1, y = 56 - (1 - Math.abs(u)) * h2(i, 1055) * 40; heap.ellipse(55 + u * 46, y, 5 + h2(i, 1056) * 4, 3.6, (px, py) => pick([0xf0e4d8, 0xb8acac, 0x847c88, 0x585468], 0.8 + (py - y) / 2.4 + h2(i, 1057), px, py)); }
    return { far, land, heap, tree: D.paintPlant(k, 'oak', 1058, 1.5, [0xe8e48c, 0xacbc5c, 0x748c4c, 0x4c6848, 0x30483f]), tent: D.paintTent(k, { w: 104, h: 44, poles: 3, cols: [0xd0a888, 0x8c6868, 0x503f52], stripe: 0x6c4c58 }) };
  }
  function abraham(f, s, A, t, v, n) {
    const G = A.abe, P = f.at(1), cast = {}, fade = n === 58 ? 1 - ease((v - 0.8) / 2.4) : 1, day = n === 56 ? ease(v / 5) : 0, I = n === 58 ? ease((v - 1) / 3) : 0;
    f.camera(0);
    if (n === 56) D.shine(f, 366, Math.round(158 - day * 44), { r: 16, halo: 240 }); else if (n === 53) D.overcast(f); else D.drawStars(f, t, A.stars, (n === 58 ? 1 - I : 1) * 1.1);
    f.layer(G.far, 0.2, { x: -40, y: 116, reveal: fade }); f.layer(G.land, 1, { x: -40, y: 160, reveal: fade });
    if (n !== 58) D.windGrass(P, t, [0, 480, 206, 266], n === 53 ? [0xc4bca0, 0x7c8068] : [0xecec9c, 0x98a85c], { count: 90, seed: 1059, on: (x, y) => y > RISE(x) + 6 });
    const o = { reveal: fade };
    D.place(f, G.tree, 78, RISE(78) + 6, o); if (n !== 53) D.place(f, G.tent, 196, RISE(196) + 6, o); else D.place(f, G.heap, 214, RISE(214) + 10);
    if (n === 39 || n === 40) { cast.xabram = { scale: 2, person: 'abram', x: n === 40 && v > 0.8 ? 306 : 262, y: 236, dir: 1, look: n === 39 ? 'up' : 'ahead', pose: n === 40 && v > 2.6 ? 'kneel' : 'stand', hand: n === 39 && v > 1 ? [6, -20] : n === 40 && v > 2.6 ? [8, -12] : null }; if (n === 40) ['visitor', 'visitor', 'visitor'].forEach((w, i) => { cast[`x${i}`] = { scale: 2, person: w, x: 352 + i * 32, y: 236 + (i % 2) * 7, dir: -1, hold: i ? undefined : 'staff' }; }); f.light(284, 208, 80, 0.7, 1); f.light(380, 208, 70, n === 40 ? 0.5 : 0, 1); }
    if (n === 53) { D.person(D.scaled(P, 300, 236, 2), 300, 236, { who: 'isaac', dir: -1, look: 'down', blink: t % 4 < 0.1 }); D.person(D.scaled(P, 328, 242, 2), 328, 242, { who: 'ishmael', dir: -1, look: 'down', blink: t % 5 < 0.1 }); f.light(300, 208, 60, 0.4, 1); D.flock(P, t, 5, 90, 0x3c3844); }
    if (n === 56) { cast.xabram = { scale: 2, person: 'abram', x: v < 1.4 ? 262 : 292, y: 236, dir: 1, look: 'ahead', smile: true, hand: v > 2.4 ? [8, -20] : null }; f.light(292, 208, 90, 0.3 + day * 0.4, 1); const y = 154; D.person(f.at(1, { reveal: clamp((v - 2.6) / 2, 0, 1), shadow: false }), 366, y + 4, { who: 'jesus', figure: 'vision', cloth: [0xffffff, 0xfff4dc, 0xe0c8a8], dir: -1 }); }
    if (n === 58) {
      cast.xabram = fade > 0.4 ? { scale: 2, person: 'abram', x: 292, y: 236, dir: 1, look: 'up' } : undefined; if (!cast.xabram) delete cast.xabram;
const r = I * (120 + 4 * Math.sin(t * 1.3)); if (I > 0.02) for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) { const d = Math.hypot(x - 240, y - 172), a = I * 1.2 * Math.exp(-((d / (r + 1)) ** 1.5)) + (bayer(x, y) - 0.5) * 0.06; if (a > 0.03) f.blendSky(x, y, d < r * 0.5 - bayer(x, y) * 14 ? 0xfffdf0 : d < r * 0.9 + bayer(x, y) * 20 ? 0xffeec0 : 0xf8cc88, Math.min(1, a)); } f.light(240, 196, 90, I * 1.1, 1);
      D.person(D.scaled(f.at(1, { reveal: clamp(I * 1.6, 0, 1), shadow: false }), 240, 226, 2), 240, 226, { who: 'jesus', dir: 1, blink: t % 5 < 0.1, wind: Math.sin(t) });
    }
    D.drawCast(f, s, A.mem, cast, { xabram: 262, x0: 440, x1: 470, x2: 500 }, { fade: 0.8, walk: () => ({ pace: 30, max: 3 }) });
  }

  D.scene({
    id: 'light-of-the-world',
    textArea: 'top',
    verses: {
      '8:1': 'Jesus goes up to the mount of Olives, and sits there in the dark across from the city.',
      '8:2': 'Early, by a tall pale wall in the temple, the people come to him, and he sits down to teach.',
      '8:3': 'Men drive a woman in before him, and their shadows climb the wall behind her.',
      '8:4': 'She was taken in the very act, they say, and point.',
      '8:5': 'Up go the stones. On the wall the shadows stand like giants with their arms raised.',
      '8:6': 'Jesus stoops down, and writes with his finger on the ground.',
      '8:7': 'He stands up. He that is without sin among you, let him first cast a stone. The arms come down.',
      '8:8': 'And again he stoops, and goes on writing.',
      '8:9': 'The eldest goes first. One by one they leave, and one by one the shadows go from the wall.',
      '8:10': 'There are two shadows left, his and hers. Woman, where are those thine accusers?',
      '8:11': 'Neither do I condemn thee. She turns, and walks away in the light.',
      '8:12': 'Night in the temple court. The two great lamps flare up; he stands between them: I am the light of the world.',
      '8:13': 'Pharisees come out of the dark, pointing. Thy record is not true.',
      '8:14': 'I know whence I came, he answers, and whither I go.',
      '8:15': 'He opens his empty hand. I judge no man.',
      '8:16': 'He looks up. I am not alone.',
      '8:17': 'He holds up a hand: the testimony of two.',
      '8:18': 'The light about him grows. The Father beareth witness of me.',
      '8:19': 'Where is thy Father? they ask.',
      '8:20': 'They come up close to him, and nobody lays a hand on him.',
      '8:21': 'The lamps sink. I go my way, and ye shall seek me.',
      '8:22': 'They mutter behind their hands. Will he kill himself?',
      '8:23': 'He points up: I am from above. All the court looks where he points.',
      '8:24': 'They look at the ground, and the light is low on them.',
      '8:25': 'Who art thou? The same that I said unto you from the beginning.',
      '8:26': 'He speaks to the world what he has heard from above.',
      '8:27': 'They look at one another, and do not understand.',
      '8:28': 'A bare hill, and what is on it black against the light. When ye have lifted up the Son of man.',
      '8:29': 'The light behind it grows. The Father hath not left me alone.',
      '8:30': 'Back between the lamps, hands go to hearts all over the court, for many believed.',
      '8:31': 'He stands at the foot of a cellar stair, where two men in chains push a millstone round. Continue in my word.',
      '8:32': 'The door above comes wide open, and the mill stops. The truth shall make you free.',
      '8:33': 'Others stand by with their hands up. We were never in bondage to any man!',
      '8:34': 'Round goes the mill, and round go the men. Whosoever sins is the servant of sin.',
      '8:35': 'A servant takes up his sack and is sent away; the son of the house stays.',
      '8:36': 'The Son touches the chain, and it falls, and the man goes up toward the light.',
      '8:37': 'Late sun on the pale wall, and the shadows of angry men on it again.',
      '8:38': 'He points up. I speak that which I have seen with my Father.',
      '8:39': 'Abraham is our father, they say. Abraham stands by his tent under the stars.',
      '8:40': 'When strangers came to Abraham, he ran and bowed to them.',
      '8:41': 'We have one Father, even God! Their arms fly up on the wall.',
      '8:42': 'I came from God, he says; he sent me.',
      '8:43': 'They have turned to talk to each other. They cannot hear his word.',
      '8:44': 'The lamps go out over the court, down to a red thread. There is no truth in the father of lies; only one light is left.',
      '8:45': 'He tells them the truth, and they look at the ground.',
      '8:46': 'He opens his hand to them: which of you convinceth me of sin?',
      '8:47': 'He points up again. Half of them have turned their backs.',
      '8:48': 'Thou art a Samaritan, and hast a devil! The shadows jab at him.',
      '8:49': 'He lays a hand on his breast. I honour my Father.',
      '8:50': 'There is one, he says, who seeks and judges.',
      '8:51': 'If a man keep my saying, he shall never see death.',
      '8:52': 'Now we know that thou hast a devil. Abraham is dead!',
      '8:53': 'A grey sky, the tent gone, and Abraham’s sons at a heap of stones.',
      '8:54': 'It is my Father that honoureth me. The light is warm on him.',
      '8:55': 'Ye have not known him; but I know him.',
      '8:56': 'The old man at his tent sees day begin beyond the hills, and someone standing in it, and he is glad.',
      '8:57': 'Not yet fifty years old, and hast thou seen Abraham?',
      '8:58': 'Tent and tree and stars all fade, and only light is left, and him in it. Before Abraham was, I am.',
      '8:59': 'They take up stones, and the wall is full of raised arms. He goes through the midst of them, and is gone.',
    },
    setup(k) {
      const bars = k.layer(900, 90); D.paintCloud(bars, 'bars', 1061, [0x9c9490, 0x787478, 0x5c5c68, 0x444858], 0.65);
      return { mem: {}, mount: paintMount(k), wall: paintWall(k), lamps: paintLampCourt(k), hill: paintHill(k), mill: paintMill(k), abe: paintAbe(k), bars, stars: D.makeStars(180, 520, 130) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where + (where === 'wall' && n > 11 ? 'late' : where === 'abraham' ? skyOf(n) : ''));
      D.daylight(f, s, SKIES, skyOf(n), { mount: 140, wall: 120, lamps: 120, hill: 170, mill: 120, abraham: 170 }[where], n === 56 ? 4 : 2.4);
      if (where === 'wall') D.overcast(f);
      f.haze = 0.09; f.wash = 0.5;
      ({ mount, wall, lamps, hill, mill, abraham })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, n = A.n;
      if (A.where === 'wall') D.particles(t, 0.12, 6, (i, age, u) => f.add(h2(i, 1071) * 480 + Math.sin(age + i) * 6, 60 + h2(i, 1072) * 190 - age * 3, 0.34 * Math.sin(u * 3.1), 0.26 * Math.sin(u * 3.1), 0.16 * Math.sin(u * 3.1)));
      if (A.where === 'lamps') { STAND.forEach((x, q) => D.particles(t + q, 0.14, 2.6, (i, age, u) => f.add(x - 44 + h2(i, q + 1073) * 88 + Math.sin(age * 3 + i) * 5, 26 - age * 16, 1 - u, 0.6 * (1 - u), 0.2 * (1 - u)))); if (n === 44) STAND.forEach((x) => D.rise(f, t, x, 30, 9, 1, 40, 0x3c3c54)); if (A.own > 0.8) D.shaft(f, t, 240, 246, 0.6, { spread: 44, lean: 0, color: 0xfff4d4 }); }
      if (A.where === 'mill' && A.open > 0.1) D.shaft(f, t, 330, 244, Math.min(1, A.open) * 0.8, { spread: 44, lean: 110, color: 0xfff0c8 });
    },
  });
})(globalThis.Diorama);
