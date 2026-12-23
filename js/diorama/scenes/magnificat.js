// Luke 1:39-80. A line of cypresses climbing a crest above ridge behind ridge of hill country. A walled court under a pomegranate tree.
// Mary on a hill of red anemones before a cloud as tall as the sky, and what she sings played out in shadow along its foot. A roof above
// a black valley, where the stars join up into what Zacharias says, until the sun comes up in the notch. A red canyon with one beam in it.
// Its own: the shadow play before the cloud, and the constellations.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const { pick, fill, stone, shade, lamp, terraces } = D.luke;
  const num = (ref) => Number(ref.split(':')[1]);
  const inside = (n, a, b) => n >= a && n <= b;
  const placeOf = (n) => (n === 39 || n === 56 || n === 65 ? 'hills' : n <= 45 || inside(n, 57, 66) ? 'court' : n <= 55 ? 'song' : n <= 79 ? 'valley' : 'canyon');
  D.PEOPLE.magnificatElisabeth = { ...D.PEOPLE.gabrielElisabeth };
  D.PEOPLE.magnificatZach = { ...D.PEOPLE.gabrielZach, cloth: [0xf0e0b8, 0xc8a878, 0x907058] };
  D.PEOPLE.magnificatMidwife = { ...D.PEOPLE.jochebed, cloth: [0xe8c880, 0xb48c54, 0x7c5c44] };
  D.PEOPLE.magnificatElder = { ...D.PEOPLE.haran, cloth: [0x9cacc8, 0x6c7ca4, 0x485478] };
  D.PEOPLE.magnificatAunt = { ...D.PEOPLE.naomi, cloth: [0xa8b484, 0x788c60, 0x506448] };
  D.PEOPLE.magnificatYouth = { ...D.PEOPLE.baptist };
  const WHITE = [0xffffff, 0xd8d0c4];

  const SKIES = {
    morning: { cols: [0x5c90b8, 0x90b8c8, 0xc4d8cc, 0xecead0, 0xfff4d8], amb: [1, 1, 0.94] },
    gold: { cols: [0x506898, 0x9890a4, 0xdcac94, 0xf8cc88, 0xffe8a8], amb: [1, 0.86, 0.72] },
    night: { cols: [0x081230, 0x102048, 0x1c3460, 0x305078, 0x50748c], amb: [0.36, 0.44, 0.68] },
    day: { cols: [0x3c84bc, 0x70acd0, 0xa8ccd4, 0xd8e4d4, 0xf8f4dc], amb: [1.06, 1, 0.9] },
    late: { cols: [0x1c2450, 0x3c3868, 0x744c78, 0xb86c78, 0xe89c7c], amb: [0.56, 0.5, 0.66] },
    song: { cols: [0x2c7488, 0x509c9c, 0x8cc0a8, 0xd0dcb0, 0xf8ecb4], amb: [1, 0.92, 0.82] },
    grand: { cols: [0x50447c, 0x90608c, 0xd0888c, 0xf4b884, 0xffe09c], amb: [0.96, 0.78, 0.72] },
    wrath: { cols: [0x1c2438, 0x343c54, 0x5c5868, 0x94746c, 0xd89c70], amb: [0.66, 0.6, 0.68] },
    abram: { cols: [0x0c1238, 0x1c2454, 0x343c70, 0x5c5c88, 0x9488a0], amb: [0.5, 0.48, 0.7] },
    deep: { cols: [0x040a1c, 0x081430, 0x0e2044, 0x183258, 0x28486c], amb: [0.32, 0.38, 0.6] },
    first: { cols: [0x0c1a40, 0x1c3460, 0x44587c, 0x947c88, 0xe4a88c], amb: [0.46, 0.46, 0.62] },
    spring: { cols: [0x3870a8, 0x80a4bc, 0xd8c8a8, 0xfce094, 0xfff4bc], amb: [1, 0.9, 0.76] },
    canyon: { cols: [0x4898c8, 0x78b8d4, 0xa8d0d8, 0xd0e4dc, 0xf0f0dc], amb: [0.74, 0.62, 0.62] },
  };
  const skyOf = (n) => (n === 39 ? 'morning' : n <= 45 ? 'day' : n <= 47 ? 'song' : n <= 50 ? 'grand' : n <= 52 ? 'wrath' : n === 53 ? 'grand' : n === 54 ? 'song' : n === 55 ? 'abram' : n === 56 ? 'gold' : n <= 58 ? 'night'
    : n <= 64 ? 'day' : n === 65 ? 'night' : n === 66 ? 'late' : n <= 75 ? 'deep' : n <= 77 ? 'first' : n <= 79 ? 'spring' : 'canyon');

  // ---------------------------------------------------------------- the hill country, ridge behind ridge
  const CREST = (x) => Math.round(236 - 74 * D.smooth(clamp(x / 470, 0, 1)) + Math.sin(x / 37) * 3);
  const TOWNS = [[0.14, 96, 130, 156], [0.14, 330, 372, 136], [0.3, 214, 262, 150], [0.3, 420, 470, 168], [0.5, 40, 104, 186]];
  function paintHills(k) {
    const W = [0xf0e0d0, 0xc8b4b0, 0x98889c];
    const mk = (h, o) => { const L = k.layer(640, h); terraces(L, o); return L; };
    const a = mk(130, { line: (x) => 40 - 26 * Math.exp(-(((x - 410) / 80) ** 2)) - 14 * Math.exp(-(((x - 170) / 70) ** 2)) + Math.sin(x / 29) * 2, gap: 7, grow: 1.12, seed: 1101, cols: [0xd4e0d0, 0xb4ccc8, 0x9cb8c0, 0x84a4b8], wall: [0xe4e8dc, 0xb8c8cc, 0x94a8bc], light: (x) => Math.sin(x / 60) * 0.5 });
    const b = mk(130, { line: (x) => 44 - 30 * Math.exp(-(((x - 300) / 90) ** 2)) + 10 * Math.sin(x / 70) + Math.sin(x / 17) * 1.2, gap: 8, grow: 1.16, seed: 1102, cols: [0xd0e0a8, 0xa0c098, 0x7ca490, 0x648c88], wall: [0xf0ecd4, 0xb4c0b0, 0x849898], light: (x) => Math.sin(x / 47 + 1) * 0.6 });
    const c = mk(140, { line: (x) => 40 - 26 * Math.exp(-(((x - 130) / 110) ** 2)) + 26 * clamp((x - 330) / 200, 0, 1) + Math.sin(x / 23) * 1.6, gap: 9, grow: 1.22, seed: 1103, cols: [0xdce498, 0xa8c074, 0x78a064, 0x547c5c, 0x406458], wall: W, light: (x) => Math.sin(x / 52 + 2) * 0.6 });
    const crest = k.layer(600, 140);
    D.paintLand(crest, { top: 140, line: (x) => CREST(x - 60), bottom: 280, seed: 1104, swell: 1.3, cols: [0xd8dc88, 0xa0b45c, 0x688c4c, 0x44683f, 0x2c4c38],
      marks: [['grass', 14, [0xe8ec98, 0x8cac50, 0x3c603a]], ['stone', 1, [0xf4ecdc, 0xb4a8a4, 0x6c6474]]], over: (x, y) => { const d = y - CREST(x - 60) - 8, w = 3.6 + Math.sin(x / 19) * 0.6; return Math.abs(d) < w ? (d < -w + 1.4 ? 0xfff0c8 : h2(x, y) > 0.9 ? 0xb89470 : d > w - 1.4 ? 0xc09c74 : 0xe4c898) : null; } });
    const v = [k.layer(640, 60), k.layer(640, 60), k.layer(640, 60)], LIME = [0xfff4dc, 0xd8c4b4, 0xa4949c, 0x747088];
    return { a, b, c, crest, cyp: [0.9, 1.2, 1.5, 1.8].map((z, i) => D.paintPlant(k, 'cypress', 1110 + i, z, [0x94a858, 0x5c7c44, 0x3c5c3c, 0x284434, 0x1a302c])), towns: TOWNS.map((T, i) => { const L = k.layer(100, 50); D.paintVillage(L, { x0: 8, x1: 8 + T[2] - T[1], base: () => 44, cols: LIME, rows: 3, seed: 1120 + i, lit: 0 }); return L; }) };
  }
  function hills(f, s, A, t, v, n) {
    const H = A.hills, P = f.at(1), dark = n === 65, lit = [];
    f.camera(0);
    if (n === 39) D.shine(f, 122, 74, { r: 11, halo: 150 }); else if (n === 56) D.shine(f, 88, 104, { r: 13, halo: 180 }); else { D.drawStars(f, t, A.stars, 1); D.moon(f, 386, 48, 0.7, 11); }
    if (!dark) D.drift(f, t, A.cloud, 0.08, 1.6, { x: -60, y: 60 });
    const town = (i) => { const [d, x0, , y] = TOWNS[i]; f.layer(H.towns[i], d, { x: x0 - 8, y: y - 44 }); };
    const lamps = (i) => { const [d, x0, x1, y] = TOWNS[i], Q = f.at(d), on = clamp((v - 1 - i * 0.9) / 0.8, 0, 1); if (!dark || !on) return; for (let q = 0; q < 9; q++) { const x = x0 + 4 + h2(q, i + 31) * (x1 - x0 - 8), yy = y - 3 - h2(q, i + 41) * 11; if (h2(q, i) < on) { Q.glow(x, yy, [1, 0.8, 0.4], 1.4); Q.glow(x, yy + 1, [1, 0.66, 0.3], 1.2); } } lit.push([(x0 + x1) / 2, y - 6, d, on]); };
    f.layer(H.a, 0.14, { x: -60, y: 100 }); town(0); town(1); lamps(0); lamps(1);
    f.layer(H.b, 0.3, { x: -60, y: 122 }); town(2); town(3); lamps(2); lamps(3);
    D.flock(P, t, 6, 86, 0x5c7480);
    f.layer(H.c, 0.5, { x: -60, y: 150 }); town(4); lamps(4);
    for (const [x, y, d, on] of lit) f.light(x, y, 44, on * 0.8, d);
    f.layer(H.crest, 1, { x: -60, y: 140 });
    [[30, 1], [96, 2], [172, 1], [248, 3], [330, 2], [420, 3]].forEach(([x, z], i) => D.place(f, H.cyp[z], x + Math.round(Math.sin(t * 0.8 + i) * 0.7), CREST(x) + 2));
    const cast = {}, feet = (x) => CREST(x) + 8;
    if (n === 39) cast.hmary = { person: 'mary', x: v < 0.3 ? 14 : 300, dir: 1, look: 'ahead' };
    if (n === 56) { cast.homeward = { person: 'mary', x: v < 0.3 ? 392 : 122, dir: -1 }; }
    if (dark) { cast.teller = { person: 'magnificatElder', x: v < 0.3 ? 420 : 226, dir: -1, hold: 'staff', hand: null }; cast.hearer = { person: 'magnificatAunt', x: v < 0.3 ? 120 : 204, dir: 1 }; f.light(v < 0.3 ? 420 : 215, CREST(215) - 6, 46, 0.7, 1); }
    D.drawCast(f, s, A.mem, cast, { hmary: 14, homeward: 392, teller: 420, hearer: 120 }, { feet, wind: 1, walk: () => ({ pace: 34, max: 9 }) });
    D.windGrass(P, t, [-10, 490, 190, 268], dark ? [0x7c98a0, 0x38545c] : [0xf0f0a0, 0x90ac54], { count: 130, seed: 1130, on: (x, y) => y > CREST(x) + 15 });
  }

  // ---------------------------------------------------------------- Elisabeth's court
  const WALL = 204, GATE = [332, 392], HOUSE = 112;
  function paintCourt(k) {
    const L = k.layer(560, 270), HON = [0xfff0cc, 0xf0d09c, 0xd4a878, 0xac8064, 0x7c5c58, 0x54404c];
    fill(L, 0, 0, 560, 270, (x, y) => {
      const sx = x - 40;
      if (y >= WALL) {
        const p = (y - WALL) / 66, r = Math.floor(Math.sqrt(p) * 6), wide = 24 + r * 10, xx = sx + h2(r, 1201) * 50 + (sx - 240) * -p * 0.3;
        const dap = vnoise(sx / 9, y / 3.4, 1202) + 0.5 - Math.hypot((sx - 206) / 150, (y - 226) / 30) * 0.62, petal = h2(x, y * 3) > 0.992 && Math.abs(sx - 220) < 130;
        if (petal) return 0xe05048;
        return pick(HON, 1.1 + (dap > 0.6 ? 1.1 : 0) + (h2(Math.floor(xx / wide), r + 1203) - 0.5) * 0.9 + (D.mod(xx, wide) < 1.3 || Math.sqrt(p) * 6 - r < 0.1 ? 1 : 0) + clamp((130 - sx) / 80, 0, 1.2), x, y);
      }
      if (sx < HOUSE) { // the house, close on the left, its face turned from the sun
        const dx = sx - 58, d = y < 140 ? Math.hypot(dx / 20, (y - 140) / 18) : Math.abs(dx) / 20;
        if (d < 1) return pick([0x6c4840, 0x4c3438, 0x342630], 0.7 + (y - 130) / 60, x, y);
        if (d < 1.28) return pick(HON, 0.8 + h2(Math.floor(y / 11), dx < 0 ? 1 : 2) + (y % 11 === 0 ? 1 : 0), x, y);
                return pick(HON, 1.9 + stone(x, y, 13, 30, 1204) + (sx > HOUSE - 3 ? -1.6 : 0) + (y < 60 ? 0.8 : 0), x, y);
      }
      const top = 128 + Math.sin(sx / 40) * 1.5; if (y < top) return null;
      const gx = (sx - (GATE[0] + GATE[1]) / 2) / 30, g = y < 158 ? Math.hypot(gx, (y - 158) / 24) : Math.abs(gx);
      if (g < 1) return y > 198 ? pick(HON, 0.4, x, y) : null;
      if (g < 1.24) return pick(HON, 0.2 + h2(Math.floor(Math.atan2(y - 158, sx - 362) * 6), 3) * 1.1, x, y);
      return pick(HON, 1 + stone(x, y, 11, 27, 1205) + (y < top + 2 ? -1.2 : y < top + 5 ? 0.9 : 0) + (sx < 150 ? 0.9 : 0), x, y);
    });
    const tree = D.paintPlant(k, 'oak', 1206, 1.55, [0xd8dc78, 0x9cb44c, 0x648c40, 0x40683a, 0x284834]);
    const at = (x, y) => tree.mask[Math.round(y) * tree.w + Math.round(x)];
    for (let i = 0; i < 90; i++) { const x = 10 + h2(i, 1207) * (tree.w - 20), y = 14 + h2(i, 1208) * tree.h * 0.52; if (at(x, y) && at(x - 5, y) && at(x + 5, y) && at(x, y + 5)) { tree.ellipse(x, y, 3.4, 3.4, (px, py) => pick([0xffa080, 0xe44c40, 0xb02c38, 0x741c30], Math.hypot(px - x + 1.6, py - y + 1.8) / 1.7, px, py)); tree.rect(x - 1, y + 3, 3, 2, 0xb02c38); } }
    const hillA = k.layer(560, 100), hillB = k.layer(560, 100);
    D.paintRange(hillA, { ridge: (x) => 36 - 20 * Math.exp(-(((x - 420) / 90) ** 2)) - 14 * Math.exp(-(((x - 210) / 60) ** 2)) + Math.sin(x / 27) * 2, cols: [0xc8dce0, 0xa0bccc, 0x7ca0bc, 0x6488a8], grain: 30, seed: 1209, light: 1 });
    terraces(hillB, { line: (x) => 42 - 16 * Math.exp(-(((x - 330) / 80) ** 2)) + Math.sin(x / 33) * 3, gap: 8, grow: 1.15, seed: 1210, cols: [0xe0e8a0, 0xacc87c, 0x7ca46c, 0x5c8464], wall: [0xfff4dc, 0xc8c0a8, 0x949c94] });
    return { L, tree, hillA, hillB };
  }
  const TABLET = (Q, x, y, d) => { Q.rect(x - 5, y - 8, 11, 13, 0x7c5038); Q.rect(x - 4, y - 7, 9, 11, 0xf4dca0); Q.rect(x - 3, y - 5, 7, 1, 0x5c3830); Q.rect(x - 3, y - 2, 5, 1, 0x5c3830); Q.rect(x - 3, y + 1, 6, 1, 0x5c3830); };
  const LAMP = (Q, x, y) => { Q.rect(x - 2, y - 1, 6, 2, 0xb0704c); Q.glow(x + 4, y - 3, [1, 0.9, 0.5], 1.4); Q.glow(x + 4, y - 2, [1, 0.7, 0.3], 1.4); Q.glow(x + 4, y - 4, [1, 0.8, 0.4], 1.1); };
  function court(f, s, A, t, v, n) {
    const C = A.court, P = f.at(1), two = { scale: 2 }, cast = {}, night = n === 57 || n === 58, late = n === 66;
    f.camera(0);
    if (night) { D.drawStars(f, t, A.stars, 0.9); D.moon(f, 412, 56, 0.4, 9); D.overcast(f); } else if (late) { D.drawStars(f, t, A.stars, 0.5); D.overcast(f); } else D.shine(f, 428, 52, { r: 10, halo: 130 });
    if (!night && !late) D.drift(f, t, A.cloud, 0.08, 1.4, { x: -120, y: 84 });
    f.layer(C.hillA, 0.2, { x: -40, y: 90 }); f.layer(C.hillB, 0.4, { x: -40, y: 126 });
    D.flock(P, t, 4, 74, 0x5c6c80);
    f.layer(C.L, 1, { x: -40 });
    const door = s.track('door', night || late ? 1 : 0, 1.4);
    if (door > 0.02) { for (let y = 122; y < WALL; y++) for (let x = 39; x < 78; x++) { const d = y < 140 ? Math.hypot((x - 58) / 20, (y - 140) / 18) : Math.abs(x - 58) / 20; if (d < 0.97 && door > bayer(x, y) * 0.9) P.glow(x, y, [1, 0.76 - (y - 120) / 300, 0.4], 0.95); } f.light(74, 200, 130, door * (0.9 + 0.05 * Math.sin(t * 6)), 1); }
    D.place(f, C.tree, 214 + Math.round(Math.sin(t * 0.6) * 0.8), 218);
    if (n <= 45) {
      cast.elisabeth = { ...two, person: 'magnificatElisabeth', old: true, x: n === 40 ? 166 : n === 44 || n === 41 || n === 42 ? 262 : n === 43 ? 262 : 270, y: 240, dir: 1, pose: n === 40 && v < 2.6 ? 'sit' : 'stand', look: n === 43 ? 'down' : n === 42 && v > 1 ? 'up' : 'ahead', smile: n >= 41,
        hand: n === 41 ? [3, -11] : n === 42 ? [8, -22] : n === 43 ? [5, -15] : n === 44 ? [3, -11 - (Math.sin(t * 3) > 0.3 ? 1 : 0)] : n === 45 ? [8, -16] : null };
      cast.cmary = { ...two, person: 'mary', x: n === 40 && v < 0.3 ? 388 : n === 45 ? 298 : 322, y: 242, dir: -1, hand: n === 40 && v > 3 ? [7, -18] : n === 45 ? [8, -15] : n === 43 ? [3, -14] : null, look: n === 43 ? 'down' : 'ahead', smile: n === 45 };
      f.light(n >= 41 ? 264 : 330, 212, 74, n === 41 ? 0.4 + clamp(v / 2, 0, 1) * 0.7 : n === 45 ? 0.9 : 0.5, 1);
    }
    if (n === 57) {
      cast.zwait = { ...two, person: 'magnificatZach', old: true, turban: WHITE, x: v > 2.4 ? 146 : 284, y: 246, dir: -1, look: v > 2.6 ? 'ahead' : 'down' };
      cast.midwife = v > 1.6 ? { ...two, person: 'magnificatMidwife', x: 88, y: 232, dir: 1, hold: 'baby', smile: true, look: 'down' } : null; if (!cast.midwife) delete cast.midwife;
      f.light(98, 206, 60, clamp(v - 1.6, 0, 1) * 0.8, 1);
    }
    if (n >= 58 && n <= 64) {
      cast.mother = { ...two, person: 'magnificatElisabeth', old: true, x: n === 58 ? 96 : n === 60 ? 176 : 158, y: 238, dir: 1, hold: 'baby', smile: n !== 60, look: n === 60 ? 'ahead' : n === 58 ? 'ahead' : 'down' };
      if (n === 60) cast.mother.hand = [6, -13];
      f.light(cast.mother.x, 208, 70, 0.6, 1);
    }
    if (n === 58) D.drawCrowd(f, s, A.mem, 'neighbours', 9, (i) => ({ scale: 2, x: v < 0.3 ? 362 + (i % 3) * 8 : [134, 150, 178, 268, 288, 306, 332, 402, 420][i], y: [240, 254, 236, 234, 250, 238, 256, 238, 250][i], dir: -1, ...(i % 3 === 0 ? { held: LAMP } : {}), hand: i % 3 ? [6, -14 - (Math.sin(t * 2 + i) > 0.4 ? 3 : 0)] : null }), { dur: 3.4 }), [134, 268, 332].forEach((x, i) => f.light(x - 14, 208, 66, clamp(v - 0.6 - i * 0.4, 0, 1) * 0.75, 1));
    if (n >= 59 && n <= 64) {
      cast.elder = { ...two, person: 'magnificatElder', old: true, turban: WHITE, x: n === 59 && v < 0.3 ? 236 : n === 59 ? 196 : n === 60 ? 222 : 232, y: 244, dir: n >= 62 ? 1 : -1, hand: n === 59 ? [9, -15] : n === 61 ? [7, -17] : n === 62 ? [8, -19 + Math.round(Math.sin(t * 3))] : null };
      cast.aunt = { ...two, person: 'magnificatAunt', x: 270, y: 234, dir: n === 61 && v > 1.4 ? 1 : n >= 62 ? 1 : -1, hand: n === 62 ? [6, -20 + Math.round(Math.sin(t * 3 + 2))] : n === 63 && v > 4 ? [4, -20] : null };
      cast.uncle = { ...two, person: 'jacob', x: 304, y: 248, dir: n === 61 && v > 2.4 ? -1 : n >= 62 ? 1 : -1, hand: n === 61 && v > 2.4 ? [7, -16] : n === 64 ? [6, -20] : null };
      cast.zcourt = { ...two, person: 'magnificatZach', old: true, turban: WHITE, x: n === 64 ? 354 : 372, y: 242, dir: -1, look: n === 63 && v < 3.6 ? 'down' : n === 64 && v > 0.8 ? 'up' : 'ahead', smile: n === 64,
        ...(n === 63 ? { held: TABLET, hand: v < 3.6 ? [6, -12] : [8, -18] } : { hand: n === 64 ? [8, -21] : n === 62 ? [4, -14] : null }) };
      f.light(364, 208, 70, n === 64 ? 0.5 + clamp(v - 0.6, 0, 1) * 0.9 : n >= 62 ? 0.7 : 0.2, 1);
    }
    if (late) {
      cast.lastm = { ...two, person: 'magnificatElisabeth', old: true, x: 214, y: 246, dir: 1, pose: 'sit', hold: 'baby', look: 'down', smile: true };
      cast.lastf = { ...two, person: 'magnificatZach', old: true, turban: WHITE, x: 252, y: 248, dir: -1, look: 'down', hand: [5, -15] };
      [['g1', 372, 330, 1], ['g2', 400, 352, 0], ['g3', 340, 300, 2]].forEach(([key, , x, d], i) => { cast[key] = { ...two, person: ['magnificatElder', 'magnificatAunt', 'jacob'][i], x: v > 4 ? 366 - i * 4 : x, y: 236 + i * 4, dir: v > 1 + d * 0.7 && v < 4 ? -1 : 1, look: 'ahead', hand: v > 1 + d * 0.7 && v < 4 ? [3, -14] : null }; });
      f.light(222, 220, 96, 0.9 * clamp(v / 2, 0, 1) + 0.2, 1);
    }
    A.hand = s.track('handOfLord', late ? 1 : 0, 3);
    D.drawCast(f, s, A.mem, cast, { elisabeth: 166, cmary: 388, zwait: 262, midwife: 66, mother: 70, elder: 236, aunt: 270, uncle: 304, zcourt: 372, lastm: 214, lastf: 252, g1: 330, g2: 352, g3: 300 }, { fade: 0.9, walk: () => ({ pace: 38, max: 4 }) });
  }

  // ---------------------------------------------------------------- the song: a hill of anemones before a mountain of cloud
  // a cloud built of round heaps, each lit from the upper left, the nearer ones over the farther
  function billow(L, heaps, cols, foot, seed) {
    for (const [cx, cy, r, near] of heaps) for (let y = Math.floor(cy - r); y < Math.min(foot, cy + r); y++) for (let x = Math.floor(cx - r); x < cx + r; x++) {
      const dx = (x - cx) / r, dy = (y - cy) / r, w = 1 + (vnoise(x / 9, y / 8, seed) - 0.5) * 0.24, d = (dx * dx + dy * dy) * w; if (d > 1) continue;
      const z = Math.sqrt(1 - d), sun = -dx * 0.62 - dy * 0.62 + z * 0.42; // toward the light
      L.put(x, y, pick(cols, (1 - sun) * 2.6 - 0.5 + near + (vnoise(x / 5, y / 4, seed + 1) - 0.5) * 0.7 + clamp((y - 110) / 70, 0, 1) * 0.9, x, y));
    }
  }
  const RIDGE = (x) => Math.round(186 - 10 * Math.sin((x - 150) / 105) - 4 * Math.sin(x / 41));
  const SLOPE = (x) => 214 + 70 * D.smooth(clamp((x - 60) / 330, 0, 1)) - 6 * Math.exp(-(((x - 70) / 60) ** 2));
  function paintSong(k) {
    const cloud = k.layer(560, 200), ridge = k.layer(600, 110), near = k.layer(560, 80), heaps = [];
    const top = (x) => 30 + 78 * Math.abs((x - 330) / 250) ** 1.5 + 14 * Math.sin(x / 34);
    for (let j = 0; j < 7; j++) for (let i = 0; i < 26; i++) { const x = 60 + i * 20 + (h2(i, j + 1301) - 0.5) * 22, y0 = top(x), y = y0 + 20 + j * 24 + (h2(i, j + 1311) - 0.5) * 16, r = 15 + h2(i, j + 1321) * 15 + j * 1.6; if (y - r < 6) continue; heaps.push([x, y, r, j * 0.12]); }
    billow(cloud, heaps, [0xffffff, 0xfff0d0, 0xfcd8b0, 0xecb09c, 0xc48c9c, 0x947498], 196, 1330);
    D.paintLand(ridge, { top: 160, line: (x) => RIDGE(x - 60), bottom: 270, seed: 1302, swell: 1.2, cols: [0xa8b468, 0x7c9454, 0x587848, 0x405c40, 0x2c4438], marks: [['grass', 12, [0xc8d080, 0x7c9850, 0x344c38]]] });
    D.paintLand(near, { top: 190, line: (x) => SLOPE(x - 40), bottom: 270, seed: 1303, cols: [0xb4c46c, 0x7ca04c, 0x4c783f, 0x305838, 0x204030], marks: [['grass', 16, [0xd4e08c, 0x7ca44c, 0x284c34]]] });
    // anemones: round red heads on short stalks, larger as they come near
    for (let i = 0; i < 520; i++) { const x = h2(i, 1304) * 560, u = Math.pow(h2(i, 1305), 0.8), y = SLOPE(x - 40) + 3 + u * 60 - 190, r = 1 + u * 2.4; if (y > 78 || vnoise(x / 40, y / 14, 1306) < 0.42) continue; near.rect(x, y, 1, 2 + r, 0x38602f); near.ellipse(x, y, r + 0.4, r * 0.8, (px, py) => pick([0xff9470, 0xf0483c, 0xc02838, 0x801c34], 0.7 + (py - y) / r + (px - x) / r * 0.7, px, py)); if (r > 2) near.rect(x, y, 1, 1, 0x2c1828); }
    const petals = near; return { cloud, ridge, near: petals };
  }
  function song(f, s, A, t, v, n) {
    const S = A.song, P = f.at(1), MX = 104, dark = [0x4c3448, 0x3c2840];
    f.camera(0); D.overcast(f);
    const wrath = s.track('wrath', n === 51 || n === 52 ? 1 : 0, 2), night = s.track('abram', n === 55 ? 1 : 0, 2.4), grand = s.track('grand', n >= 48 && n <= 50 || n === 53 ? 1 : 0, 2.4);
    if (n === 55) D.drawStars(f, t, A.many, night);
    const rise = s.track('cloudUp', n === 46 ? 8 : n === 47 ? 0 : n === 55 ? 60 : -4, 5);
    f.layer(S.cloud, 0.1, { x: -40 + Math.round(Math.sin(t * 0.05) * 6), y: 4 + Math.round(rise), tint: [lerp(1, 0.5, wrath) * lerp(1, 0.42, night), lerp(lerp(1, 0.86, grand), 0.46, wrath) * lerp(1, 0.44, night), lerp(lerp(1, 0.8, grand), 0.52, wrath) * lerp(1, 0.7, night)] });
    if (n < 51) D.flock(P, t, 6, 60, 0xb08490);
    f.layer(S.ridge, 1, { x: -60, y: 160, tint: [0.62, 0.62, 0.66] });
    const Q = shade(f.at(1, { shadow: false }).as('crowd'), dark[1]);
    const fig = (x, o, k) => { x = Math.round(x); const y = RIDGE(x) + 3, z = k || 1.5; D.person(D.scaled(Q, x, y, z), x, y, { who: 'peter', dir: 1, ...o }); };
    const w = clamp(v / 8, 0, 1);
    if (n === 48) for (let i = 0; i < 13; i++) fig(lerp(400, 150, clamp(v / 9, 0, 1)) + i * 27 + (i % 3) * 5, { who: i % 3 === 1 ? 'joanna' : i % 3 ? 'magdalene' : 'peter', dir: -1, pose: 'walk', frame: t * 4 + i }, i % 4 === 3 ? 1 : 1.5);
    if (n === 50) { const go = lerp(160, 260, w); [['andrew', 1.5, 0, true], ['peter', 1.5, 34], ['joanna', 1.5, 66], ['son', 1.1, 96], ['daughter', 0.9, 120]].forEach(([who, k, dx, old], i) => fig(go + 120 - dx, { who, old, pose: 'walk', frame: t * 3 + i, hand: [8, -13] }, k)); }
    if (n === 51) for (let i = 0; i < 6; i++) { const flee = clamp((v - 1.6) / 4, 0, 1), dir = i < 3 ? -1 : 1, x = 312 + (i - 2.5) * 38 + dir * flee * flee * 240; if (x > 150 && x < 500) { const y = RIDGE(x) + 3; D.drawHorse(Q, Math.round(x), y, 1, flee > 0 ? dir : 1, [dark[1], dark[1], dark[1]], t, flee > 0); D.person(D.scaled(Q, Math.round(x), y - 17, 1), Math.round(x), y - 17, { who: 'peter', dir: flee > 0 ? dir : 1, pose: 'sit', hold: 'staff' }); } }
    if (n === 52) {
      const fall = D.smooth(clamp((v - 1.4) / 1.6, 0, 1)), y = RIDGE(290) + 3, a = -fall * 1.45, rot = (dx, dy) => [290 - 12 + (dx + 12) * Math.cos(a) - dy * Math.sin(a) * -1, y + (dx + 12) * Math.sin(a) + dy * Math.cos(a)];
      const bar = (x0, y0, x1, y1, z) => { const [ax, ay] = rot(x0, y0), [bx, by] = rot(x1, y1); Q.line(ax, ay, bx, by, 0, z); };
      bar(-12, 0, -12, -46, 4); bar(-12, -18, 14, -18, 4); bar(12, 0, 12, -18, 3); bar(-12, -30, 10, -30, 2); bar(-15, -46, -9, -46, 5);
      const kx = 290 - fall * 74 - clamp(v - 3, 0, 9) * 9; fig(lerp(292, 214, fall), { dir: -1, pose: fall > 0.2 && fall < 1 ? 'lie' : v > 4.6 ? 'walk' : fall > 0 ? 'lie' : 'stand', frame: t * 3, look: 'down' }, 1.5);
      const up = clamp((v - 3) / 2, 0, 1); fig(396, { who: 'joanna', dir: -1, pose: up < 0.4 ? 'kneel' : 'stand', look: up > 0.5 ? 'up' : 'down' }, 1.5 + up * 0.6); f.light(396, RIDGE(396) - 20, 60, up, 1);
      if (fall > 0.3) { const cx = kx + 40 - 30, cy = RIDGE(cx) + 1; for (let i = 0; i < 4; i++) P.rect(cx - 5 + i * 3, cy - 6 + (i % 2) * 2, 2, 4, 0xf4d070); P.rect(cx - 5, cy - 3, 11, 3, 0xc89038); }
    }
    if (n === 53) {
      const y = RIDGE(290) + 3; Q.rect(246, y - 14, 88, 4, 0); Q.rect(252, y - 12, 3, 14, 0); Q.rect(324, y - 12, 3, 14, 0); for (let i = 0; i < 6; i++) { P.ellipse(258 + i * 13, y - 17, 5, 3, 0xf0b868); }
      [[228, 1], [276, 1], [304, -1], [352, -1]].forEach(([x, dir], i) => { if (i === 1 || i === 2) { D.person(D.scaled(shade(f.at(1, { shadow: false }).as('crowd'), dark[1], y - 14), x, y, 1.5), x, y, { who: 'andrew', dir, hand: [7, -17 + (Math.sin(t * 2 + i) > 0 ? 1 : 0)] }); } else fig(x, { who: i ? 'joanna' : 'son', dir, pose: 'sit', hand: [7, -14 - (Math.sin(t * 2 + i) > 0 ? 1 : 0)] }); });
      fig(lerp(376, 474, clamp(v / 9, 0, 1)), { dir: 1, pose: 'walk', frame: t * 3, look: 'down', turban: [0, 0] }); f.light(290, y - 12, 90, 0.8, 1);
    }
    if (n === 54) { const up = clamp((v - 1.2) / 1.6, 0, 1); fig(300, { who: 'james', dir: 1, pose: up < 0.5 ? 'kneel' : 'stand', look: 'up', hand: [7, -18] }); A.help = up; f.light(300, RIDGE(300) - 14, 80, 0.5 + up, 1); }
    if (n === 55) { fig(292, { who: 'abram', dir: 1, look: 'up', hand: [7, -21] }, 2); fig(262, { who: 'joanna', dir: 1, look: 'up' }, 1.8); }
    A.north = s.track('mighty', n === 49 ? 1 : 0, 2.6);
    f.layer(S.near, 1, { x: -40, y: 190 });
    f.light(MX, 214, 90, n === 49 ? 1.1 : 0.55, 1);
    D.drawCast(f, s, A.mem, { smary: { ...{ scale: 2 }, person: 'mary', x: MX, y: 226, dir: 1, look: n === 46 && v < 1.2 ? 'down' : n === 48 || n === 53 || n === 50 ? 'ahead' : 'up', smile: true, hand: n === 46 ? [3, -14] : n === 47 ? [8, -20] : n === 48 ? [3, -14] : n === 49 ? [7, -22] : n === 51 ? [9, -17] : n === 52 ? [6, -13] : n === 53 ? [8, -14] : n === 54 ? [7, -18] : n === 55 ? [4, -15] : [6, -15] } }, { smary: MX }, { wind: 0.6 });
    D.windGrass(P, t, [-10, 400, 214, 268], [0xf0f0a0, 0x88a854], { count: 90, seed: 1331, on: (x, y) => y > SLOPE(x) + 5 });
  }

  // ---------------------------------------------------------------- the black valley, and the stars that join up
  const NOTCH = 318, ROOF = 218;
  const SHAPES = {
    // a horn; three prophets; a bow broken; two who give their hands; Abraham with his staff; people walking out free; one kneeling; a road
    69: { at: [286, 124], pts: [[-34, 22], [-22, 26], [-6, 22], [10, 10], [22, -8], [28, -28], [30, -46], [16, -26], [4, -10], [-10, 2], [-24, 8]], join: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 0]] },
    70: { who: [[250, 146, 'elijah', 1, [8, -20]], [312, 140, 'moses', 1, [8, -17]], [372, 146, 'elisha', -1, [8, -20]]] },
    71: { at: [308, 104], pts: [[-20, -42], [-2, -34], [10, -18], [6, -4], [14, 6], [8, 22], [-6, 36], [-22, 42], [-34, -2], [40, 0], [32, -7], [32, 7]], join: [[0, 1], [1, 2], [2, 3], [4, 5], [5, 6], [6, 7], [8, 9], [9, 10], [9, 11]] },
    72: { who: [[284, 146, 'peter', 1, [8, -14]], [328, 146, 'jacob', -1, [8, -14]]] },
    73: { who: [[296, 150, 'abram', 1, [7, -21]]], many: true },
    74: { who: [[236, 146, 'peter', 1, [6, -14]], [280, 142, 'joanna', 1, [6, -20]], [324, 146, 'andrew', 1, [7, -14]], [368, 142, 'magdalene', 1, [6, -20]]], walk: true },
    75: { who: [[272, 146, 'james', 1, [6, -16], 'kneel'], [330, 146, 'joanna', 1, [6, -16], 'kneel']] },
  };
  function paintValley(k) {
    const far = k.layer(600, 110), left = k.layer(600, 270), right = k.layer(600, 270), floor = k.layer(600, 100), roof = k.layer(230, 60);
    D.paintRange(far, { ridge: D.ridge(1401, 54, 18, 90, 0.4), cols: [0xa4b4d4, 0x7488b4, 0x54689c, 0x405084], foot: 0xd0c0c4, grain: 24, seed: 1401 });
    const R = [0x9ca8bc, 0x64789c, 0x40547c, 0x2c3c60, 0x1e2a48];
    D.paintRange(left, { ridge: (x) => 60 + 150 * D.smooth(clamp((x - 60) / 300, 0, 1)) + D.ridge(1402, 0, 9, 40, 0.8)(x), cols: R, grain: 26, seed: 1402, light: 1 });
    D.paintRange(right, { ridge: (x) => 212 - 128 * D.smooth(clamp((x - 370) / 190, 0, 1)) + D.ridge(1403, 0, 9, 44, 0.8)(x), cols: R, grain: 26, seed: 1403, light: -1 });
    D.paintLand(floor, { top: 180, line: (x) => 196 + 8 * Math.exp(-(((x - 378) / 90) ** 2)), bottom: 280, seed: 1404, cols: [0xa8b488, 0x788c6c, 0x506858, 0x384c4c, 0x283840], marks: [['grass', 10, [0xc0cc94, 0x64805c, 0x283c3c]], ['stone', 2, [0xd8d4cc, 0x8c8c98, 0x4c5068]]],
      over: (x, y) => { const p = clamp((y - 200) / 70, 0, 1), mid = 380 - 26 * Math.sin(p * 5) * p + 40 * p; return Math.abs(x - mid) < 1.5 + p * 7 ? (h2(x, y) > 0.85 ? 0xb09c84 : 0xe8d8b0) : null; } });
    fill(roof, 0, 0, 230, 60, (x, y) => { const e = 206 + (h2(Math.floor(y / 9), 5) - 0.5) * 3; if (x > e) return null; return pick([0xf0dcc0, 0xc8a890, 0x947c80, 0x645870, 0x443c58], (y < 3 ? 0.3 : y < 6 ? 2.6 : 1.4) + (y > 6 ? stone(x, y, 10, 24, 1405) : 0) + (x > e - 4 ? -0.8 : 0) + y / 70, x, y); });
    return { far, left, right, floor, roof, pot: D.paintPlant(k, 'broom', 1406, 0.8, [0xd87c70, 0x8ca060, 0x587448, 0x385040]) };
  }
  // someone made of stars: a figure filled with star dust, brighter at its edges
  function starPerson(P, x, y, o, k, t, frame) {
    const cells = new Map(), Q = D.shapes({ put(a, b) { a = Math.round(a); b = Math.round(b); cells.set(a + b * 1000, [a, b]); }, glow() {}, shadow() {}, as: () => Q });
    const K = 2.6;
    D.person(D.scaled(Q, x, y, K), x, y, { who: o[2], dir: o[3], hand: o[4], pose: frame === undefined ? o[5] : 'walk', frame, look: 'up' });
    for (const [a, b] of cells.values()) {
      const edge = !cells.has(a - 1 + b * 1000) || !cells.has(a + 1 + b * 1000) || !cells.has(a + (b - 1) * 1000) || !cells.has(a + (b + 1) * 1000), star = h2(a - x, b - y);
      if (star > k * 1.1) continue;
      if (star > 0.955 || (star < 0.05 && edge)) { const tw = 1.2 + 0.4 * Math.sin(t * 3 + star * 900); P.glow(a, b, [1, 0.98, 0.9], tw); P.glow(a + 1, b, [0.8, 0.9, 1], tw * 0.8); P.glow(a, b + 1, [0.8, 0.9, 1], tw * 0.8); }
      else if (edge) P.glow(a, b, [0.6, 0.74, 1], 0.95); else if (star < 0.4) P.glow(a, b, [0.3, 0.44, 0.78], 0.9); else P.glow(a, b, [0.12, 0.22, 0.46], 1);
    }
  }
  function starFigure(P, pts, join, k, t) {
    join.forEach(([a, b], i) => { const u = clamp(k * (join.length + 2) - i, 0, 1); if (u <= 0) return; const [ax, ay] = pts[a], [bx, by] = pts[b], m = Math.max(Math.abs(bx - ax), Math.abs(by - ay), 1); for (let q = 0; q <= m * u; q++) P.glow(ax + (bx - ax) * q / m, ay + (by - ay) * q / m, [0.56, 0.7, 0.96], 0.72); });
    pts.forEach(([x, y], i) => { const b = clamp(k * 3 - i * 0.08, 0, 1) * (1.1 + 0.3 * Math.sin(t * 3 + i * 2)); if (b <= 0) return; P.glow(x, y, [1, 0.98, 0.9], b * 1.3); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) P.glow(x + dx, y + dy, [0.8, 0.88, 1], b * 0.9); });
  }
  function valley(f, s, A, t, v, n) {
    const V = A.valley, P = f.at(1), S = f.at(0, { sky: true }), day = s.track('dayspring', n >= 78 ? 1 : 0, 5), near = s.track('near', n >= 78 ? 1 : n >= 76 ? 0.35 : 0, 4);
    f.camera(0);
    if (n < 78) { D.overcast(f); D.drawStars(f, t, A.stars, n >= 76 ? 0.5 : 0.9); } else D.shine(f, NOTCH, Math.round(s.track('sunUp', n === 78 && v < 0.6 ? 196 : 148, 6)), { r: 17, halo: 260 });
    if (n === 73 || n === 74) D.drawStars(f, t, A.many, s.track('manyStars', n === 73 ? 1 : 0, 2.5));
    for (const key of Object.keys(SHAPES)) {
      const g = SHAPES[key], on = Number(key) === n, k = s.track(`star${key}`, on ? 1 : 0, on ? 3.2 : 1);
      if (k <= 0.02) continue;
      const Q = f.at(0);
      if (g.pts) { const apart = Number(key) === 71 ? clamp((v - 3.4) / 2, 0, 1) * 12 : 0; starFigure(Q, g.pts.map(([x, y], i) => [g.at[0] + x + (i < 4 ? apart : i < 8 ? -apart : 0), g.at[1] + y + (i < 4 ? -apart : i < 8 ? apart : 0)]), g.join, k, t); }
      else for (const o of g.who) starPerson(Q, o[0] + (g.walk ? Math.round(clamp(v / 9, 0, 1) * 26) : 0), o[1], o, k, t, g.walk ? t * 3 : undefined);
    }
    const lum = lerp(0.72, 1, day), tint = [lerp(0.62, 1.04, near), lerp(0.7, 1, near), lerp(0.9, 0.76, near)];
    f.layer(V.far, 0.1, { x: -60, y: 126 });
    f.layer(V.left, 0.4, { x: -60, tint }); f.layer(V.right, 0.4, { x: -60, tint });
    f.layer(V.floor, 1, { x: -60, y: 180, tint: [lum, lum, lum] });
    const road = s.track('road', n >= 76 ? 1 : 0, 3); if (road > 0.02 && n < 79) for (let y = 201; y < 268; y++) { const p = (y - 200) / 70, mid = 320 - 26 * Math.sin(p * 5) * p + 40 * p, w = 1.5 + p * 7; if (1 - p < road * 1.05) for (let d = -w; d <= w; d++) if (road * 0.9 > bayer(Math.round(mid + d), y)) P.glow(Math.round(mid + d), y, lerp(0, 1, day) > 0.5 ? [1, 0.9, 0.64] : [0.62, 0.7, 0.86], 0.9); }
    // the people that sat in darkness
    D.drawCrowd(f, s, A.mem, 'indark', 12, (i) => { const up = n === 79 && v > 1 + i * 0.12, x = [246, 262, 284, 296, 348, 372, 386, 410, 428, 236, 448, 270][i], y = 214 + (i * 11) % 34; return { x: up ? Math.round(lerp(x, 332 + (y - 214) * 0.5, 0.75)) + (i % 3) * 5 : x, y: up ? y - 6 : y, pose: up ? 'stand' : 'sit', dir: up ? (x < 330 ? 1 : -1) : i % 2 ? 1 : -1, look: up || (n === 78 && v > 3) ? 'up' : 'down' }; }, { dur: 4 });
    f.warmColor = n >= 78 ? [1, 0.86, 0.56] : [1, 0.76, 0.42];
    if (day > 0.02) { f.light(NOTCH, 190, 260, day * 0.9, 1); }
    f.layer(V.roof, 1, { x: 0, y: ROOF });
    D.place(f, V.pot, 176, ROOF + 2);
    lamp(f, P, t, 36, ROOF, n >= 78 ? 0.3 : 0.9, 120);
    D.drawCast(f, s, A.mem, {
      vzach: { person: 'magnificatZach', old: true, turban: WHITE, scale: 2, x: 104, y: ROOF + 3, dir: 1, look: n === 76 ? 'down' : inside(n, 68, 75) || n === 78 ? 'up' : 'ahead', smile: n >= 76, hold: n >= 76 ? 'baby' : undefined,
        hand: n >= 76 ? [6, -13] : n === 67 ? [3, -14] : n === 68 ? [8, -21] : n % 2 ? [9, -19] : [8, -16] },
      velis: { person: 'magnificatElisabeth', old: true, scale: 2, x: n >= 76 ? 74 : 62, y: ROOF + 3, dir: 1, pose: n < 76 ? 'sit' : 'stand', look: n >= 77 ? 'ahead' : n < 76 ? 'down' : 'ahead', hold: n < 76 ? 'baby' : undefined, hand: n >= 76 ? [7, -14] : null },
    }, { vzach: 104, velis: 62 }, { wind: 0.4 });
    f.light(92, ROOF - 26, 64, 0.45 + (n === 67 ? clamp(v / 2, 0, 1) * 0.7 : 0.1), 1);
    A.filled = n === 67 ? clamp(v / 2, 0, 1) : 0; A.day = day; A.fogV = s.track('mistV', n < 77 ? 1 : 0.1, 4);
  }

  // ---------------------------------------------------------------- the deserts
  function paintCanyon(k) {
    const L = k.layer(480, 270), RED = [0xfff0c0, 0xfcc888, 0xf09c60, 0xd07048, 0xa04c40, 0x6c3440, 0x40243a];
    const lefty = (y) => 176 + 34 * Math.sin(y / 46) - 60 * clamp((60 - y) / 60, 0, 1) + (y > 190 ? -(y - 190) * 1.1 : 0), righty = (y) => 296 + 30 * Math.sin(y / 40 + 1.3) + 40 * clamp((50 - y) / 50, 0, 1) + (y > 196 ? (y - 196) * 1.2 : 0);
    fill(L, 0, 0, 480, 270, (x, y) => {
      const l = lefty(y), r = righty(y), left = x < l, right = x > r;
      if (!left && !right) { if (y < 206) { const deep = y > 40 + 26 * Math.sin(x / 22) + 14; if (!deep) return null; const q = y + 9 * Math.sin(x / 17 + y / 60) + x * 0.12; return pick(RED, 0.4 + (D.mod(q, 13) < 2 ? 0.9 : 0) + (vnoise(x / 30, q / 6, 1503) - 0.5) * 1.2 + Math.abs(x - 240) / 90 + clamp((y - 150) / 60, 0, 1) * 0.4, x, y); }
        return pick([0xfff4cc, 0xfcd49c, 0xe0a474, 0xb47858, 0x7c5050], 0.5 + Math.abs(x - 242) / 70 + (vnoise(x / 26, y / 4, 1504) - 0.5) * 1.2 + (h2(x, y) > 0.98 ? 1.4 : 0), x, y); }
      const out = left ? l - x : x - r, q = y + (left ? -1 : 1) * out * 0.35 + 16 * Math.sin(x / 47 + y / 90) + 5 * Math.sin(x / 13);
      const wave = Math.sin(out / 26 + y / 34) * 0.7;
      return pick(RED, 2.3 + clamp(out / 90, 0, 1.6) * 1.9 + wave + (D.mod(q, 17) < 1.6 ? 0.9 : D.mod(q, 17) < 3 ? -0.5 : 0) + (vnoise(x / 40, q / 5, 1501) - 0.5) * 0.9 - (out < 3 ? 1.6 : out < 9 ? 0.6 : 0), x, y);
    });
    return { L, thorn: D.paintPlant(k, 'thorn', 1505, 0.8), broom: D.paintPlant(k, 'broom', 1506, 0.8, [0xe0d8a0, 0xa8a870, 0x787c58, 0x545848]) };
  }
  function canyon(f, s, A, t, v) {
    const C = A.canyon, P = f.at(1);
    f.camera(0); D.overcast(f); f.layer(C.L, 1);
    D.place(f, C.thorn, 176 + Math.round(Math.sin(t * 1.4)), 222); D.place(f, C.broom, 330, 232);
    const grown = v > 4.4;
    f.light(240, 214, 90, 0.9, 1);
    D.drawCast(f, s, A.mem, {
      ...(grown ? {} : { boyjohn: { person: 'son', x: v < 0.3 ? 236 : 216, y: 222, dir: -1, look: 'up', scale: 1 } }),
      ...(grown ? { grownjohn: { person: 'magnificatYouth', x: 244, y: 232, dir: 1, look: 'up', scale: 2, hold: 'staff' } } : {}),
    }, { boyjohn: 236, grownjohn: 244 }, { fade: 1.6, wind: 0.8, walk: () => ({ pace: 14, max: 5 }) });
  }

  D.scene({
    id: 'magnificat',
    textArea: 'top',
    verses: {
      '1:39': 'Mary hurries up a road between cypresses, over ridge after ridge of the hill country.',
      '1:40': 'She comes in at the gate of a walled court, and an old woman under a pomegranate tree gets to her feet.',
      '1:41': 'Elisabeth stops, a hand to her belly, and light comes up round her.',
      '1:42': 'She lifts her hand over Mary and cries out.',
      '1:43': 'She bows her head to the girl before her.',
      '1:44': 'She laughs, and feels the child leap.',
      '1:45': 'The two women take hold of each other’s hands.',
      '1:46': 'Mary stands on a hill of red anemones, small before a cloud as high as the sky, and begins to sing.',
      '1:47': 'She lifts her hand, and the cloud climbs, shining.',
      '1:48': 'Along the ridge, in shadow, come women and men of every age to come, looking her way.',
      '1:49': 'Light pours down out of the cloud over the hill.',
      '1:50': 'Grandfather, father, mother and children cross the ridge hand to hand.',
      '1:51': 'The cloud darkens. Proud riders stand in a row, then break and gallop off both ways.',
      '1:52': 'A throne goes over and its crown rolls away; a woman on her knees is raised up tall.',
      '1:53': 'The hungry eat at a full table, and a rich man walks off with nothing.',
      '1:54': 'A fallen servant is lifted to his feet by a shaft of light.',
      '1:55': 'Night, and stars past counting; Abraham stands under them with Sarah, looking up.',
      '1:56': 'Three months on, in evening gold, Mary goes back down the cypress road.',
      '1:57': 'Night in the court. A lit door opens: a midwife brings out a newborn, and the old man crosses to see him.',
      '1:58': 'The neighbours come in at the gate with lamps in their hands.',
      '1:59': 'Eighth day, morning. An old kinsman reaches out to the child to name him.',
      '1:60': 'Elisabeth steps forward, the baby close against her.',
      '1:61': 'The kinsfolk turn to one another, shaking their heads.',
      '1:62': 'They all turn to Zacharias and ask him with their hands.',
      '1:63': 'He bends over a writing tablet, then holds it up for them to read.',
      '1:64': 'He throws up his hand and speaks, and the sun is on his face.',
      '1:65': 'Night over the hills. Two people talk on the road, and town after town lights its lamps.',
      '1:66': 'The guests look back from the gate at the child under the tree, where a light rests.',
      '1:67': 'On the roof, above a black valley, Zacharias fills his lungs beside one lamp.',
      '1:68': 'He lifts his hand to the stars.',
      '1:69': 'Star joins to star and makes a horn.',
      '1:70': 'Three prophets stand up in stars, their hands raised.',
      '1:71': 'A bow and arrow, drawn in stars, breaks in two.',
      '1:72': 'Two figures of stars give each other the hand.',
      '1:73': 'Abraham stands with his staff in a sky crowded with stars.',
      '1:74': 'People of starlight walk free across the dark.',
      '1:75': 'They kneel.',
      '1:76': 'He takes his little son in his arms, and down in the valley a road begins to show.',
      '1:77': 'The mist draws off the valley floor, and the sky turns pale.',
      '1:78': 'The sun rises in the notch of the mountains.',
      '1:79': 'The people who sat in the dark get up, and walk to the road in the light.',
      '1:80': 'A boy alone in a red canyon looks up at the sun; and then he is a man.',
    },
    setup(k) {
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 1510, [0xffffff, 0xfcf4ec, 0xe4e4e8, 0xc4d0dc], 0.4);
      return { mem: {}, cloud, hills: paintHills(k), court: paintCourt(k), song: paintSong(k), valley: paintValley(k), canyon: paintCanyon(k), stars: D.makeStars(150, 520, 160), many: D.makeStars(1100, 520, 170) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { hills: 150, court: 150, song: 180, valley: 186, canyon: 80 }[where], n === 78 ? 4 : 2);
      f.haze = 0.09; f.wash = 0.5;
      ({ hills, court, song, valley, canyon })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, n = A.n;
      if (A.where === 'court' && A.hand > 0.02) D.shaft(f, t, 226, 250, A.hand * 0.7, { spread: 40, lean: 36, color: 0xffecb8 });
      if (A.where === 'song') {
        if (A.north > 0.02) D.shaft(f, t, 110, 236, A.north * 0.8, { spread: 80, lean: 90, color: 0xfff4d0 });
        if (n === 54) D.shaft(f, t, 300, 186, clamp(v / 1.4, 0, 1) * 0.8, { spread: 26, lean: 24, color: 0xfff4d0 });
        for (let i = 0; i < 18; i++) { const u = D.mod(h2(i, 1521) + t * 0.05, 1); f.blend(u * 540 - 30, 236 - u * 60 + Math.sin(t + i) * 8 + h2(i, 1522) * 30, 0xf0584c, 0.9); }
      }
      if (A.where === 'valley') { if (A.fogV > 0.05) D.haze(f, t, 186, 240, A.day > 0.3 ? 0xffe4b0 : 0x6c80a8, 0.42 * A.fogV, 5); if (n >= 78) D.shaft(f, t, NOTCH, 260, A.day * 0.5, { spread: 120, lean: 0, color: 0xfff0b8 }); if (n === 67) D.shaft(f, t, 104, ROOF, A.filled * 0.6, { spread: 24, lean: 8, color: 0xfff0c8 }); }
      if (A.where === 'court' && n !== 57 && n !== 58) for (let i = 0; i < 16; i++) { const u = D.mod(h2(i, 1531) + t * (0.05 + h2(i, 1532) * 0.04), 1), x = 140 + h2(i, 1533) * 160 + u * 50 + Math.sin(t * 1.3 + i) * 6, y = 130 + u * 116; f.blend(x, y, 0xe84c40, 0.95); f.blend(x + 1, y, 0xb02c38, 0.95); }
      if (A.where === 'canyon') for (let i = 0; i < 40; i++) { const u = D.mod(h2(i, 1541) + t * 0.04, 1); f.blend(200 + h2(i, 1542) * 110 + Math.sin(t * 0.7 + i) * 9 + u * 30, 238 - u * 190, 0xfff0c8, 0.8 * Math.sin(u * 3.1)); }
      if (A.where === 'canyon') D.shaft(f, t, 240, 246, 0.95, { spread: 54, lean: 40, color: 0xffe4ac });
    },
  });
})(globalThis.Diorama);
