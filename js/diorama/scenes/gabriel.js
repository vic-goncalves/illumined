// Luke 1:1-38. A writer's lamp, with the shadows of everyone who told him thrown on the wall. A terraced hill in Judaea. The holy
// place, small people before a veil as high as the frame. The temple door at sunset. A room in the blue rock at Nazareth, open to the stars.
// Its own: what the angel says is worked in gold thread on the veil, and five moons rise for the five months.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, mixc } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const inside = (n, a, b) => n >= a && n <= b;
  // paint a box pixel by pixel; the colour function may return null for nothing
  const fill = (L, x0, y0, x1, y1, fn) => { for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const c = fn(x, y); if (c !== null && c !== undefined) L.put(x, y, c); } };
  // the tone of laid stone: each block its own shade, a dark seam under it and a light lip on top
  const stone = (x, y, tall, wide, seed) => {
    const c = Math.floor(y / tall), w = wide + (c % 3) * wide * 0.16, xx = x + h2(c, seed) * wide * 1.7;
    return (h2(Math.floor(xx / w), c + seed) - 0.5) * 1.1 + (vnoise(x / 6, y / 4, seed) - 0.5) * 0.6 + (D.mod(y, tall) < 1 || D.mod(xx, w) < 1 ? 0.9 : D.mod(y, tall) < 2 ? -0.4 : 0);
  };
  // painters that draw a person in one colour: a shadow on a wall, or a shape made of light
  const shade = (Q, c, low) => D.shapes({ put(x, y) { if (y < (low || 999)) Q.put(x, y, c); }, glow() {}, shadow() {}, as: () => shade(Q, c, low) });
  const gilt = (Q, c, k) => {
    const lum = (x) => { const [r, g, b] = D.rgb(x); return 0.58 + 0.7 * (r * 0.4 + g * 0.45 + b * 0.15); };
    return D.shapes({ put(x, y, col) { const l = k * lum(typeof col === 'function' ? 0xffffff : col || 0xffffff); Q.glow(x, y, [c[0] * l, c[1] * l, c[2] * l], 1); }, glow() {}, as: () => gilt(Q, c, k) });
  };
  // a clay lamp with its flame, and the light it gives
  const lamp = (f, P, t, x, y, k, r) => {
    P.rect(x - 4, y - 3, 8, 3, 0x9c5c3c); P.rect(x - 3, y - 4, 5, 1, 0xd08c5c); P.rect(x + 4, y - 4, 2, 2, 0x9c5c3c);
    if (k > 0.02) { D.fire(P, t, x + 5, y - 4, 2, 6 + k * 2, k); f.light(x + 5, y - 8, r || 100, k * (0.94 + 0.06 * Math.sin(t * 7) * Math.sin(t * 2.3)), 1); }
  };
  // a hillside cut in terraces: dry-stone walls that follow the curve of the hill, wider apart as they come near
  const terraces = (L, o) => fill(L, 0, 0, L.w, L.h, (x, y) => {
    const d = y - o.line(x); if (d < 0) return null;
    let from = 0, i = 0, gap = o.gap || 9;
    for (; i < 14; i++) { const to = from + gap; const b = to + Math.sin(x / (50 + i * 9) + i * 2 + (o.seed || 0)) * (1.5 + i * 0.7); if (d < b) break; from = to; gap *= o.grow || 1.3; }
    const wall = 2 + i * 1.1, start = i ? from + Math.sin(x / (50 + (i - 1) * 9) + (i - 1) * 2 + (o.seed || 0)) * (1.5 + (i - 1) * 0.7) : -99, in0 = d - start;
    if (i && in0 < wall) { const w = 4 + i * 1.6, xx = x + h2(i, Math.floor(in0 / 3)) * 9; return pick(o.wall, in0 < 1 ? 0 : 1 + in0 / wall * 1.4 + (h2(Math.floor(xx / w), i * 7 + Math.floor(in0 / 3)) - 0.5) * 1.4 + (D.mod(xx, w) < 1 ? 0.8 : 0), x, y); }
    const lit = o.light ? o.light(x, y) : 0, u = clamp((in0 - wall) / gap, 0, 1);
    const grass = h2(x, y) > 0.93 - i * 0.004 ? (h2(x + 5, y) > 0.5 ? -1.2 : 1) : 0;
    return pick(o.cols, 2.4 - u * 1.3 + (in0 - wall < 2 && i ? 1.2 : 0) - lit + (vnoise(x / 22, y / 6, o.seed || 1) - 0.5) * 1.3 + grass, x, y);
  });
  D.luke = { pick, fill, stone, shade, gilt, lamp, terraces };           // the painters the other scenes of Luke use as well
  const placeOf = (n) => (n <= 4 ? 'study' : n <= 7 || inside(n, 23, 25) ? 'terrace' : n === 10 || n === 21 || n === 22 ? 'court' : n <= 20 ? 'holy' : 'cave');
  const GOLD = [1, 0.8, 0.4];
  D.PEOPLE.gabrielLuke = { ...D.PEOPLE.nazjoseph, cloth: [0x8cb8b0, 0x5c8c88, 0x3c6064] };
  D.PEOPLE.gabrielZach = { ...D.PEOPLE.eleazar, cloth: [0xfcf8ec, 0xe4dcc8, 0xa89c94] };
  D.PEOPLE.gabrielElisabeth = { ...D.PEOPLE.jochebed, cloth: [0xc87868, 0x984c50, 0x68343f] };
  D.PEOPLE.gabrielAngel = { ...D.PEOPLE.angel, cloth: [0xffffff, 0xfcf0cc, 0xe0c48c] };
  const LINEN = [0xffffff, 0xd8d0c4];

  const SKIES = {
    study: { cols: [0x181018, 0x20141c, 0x281a20, 0x302024, 0x382828], amb: [0.42, 0.34, 0.36] },
    honey: { cols: [0x5c74a8, 0xa098ac, 0xe0b09c, 0xf8cc88, 0xffe4a0], amb: [1, 0.86, 0.72] },
    late: { cols: [0x2c2c5c, 0x5c4474, 0xa05c74, 0xe08c6c, 0xfcb878], amb: [0.7, 0.56, 0.62] },
    months: { cols: [0x101c40, 0x1c3058, 0x305074, 0x54788c, 0x88a09c], amb: [0.42, 0.5, 0.72] },
    morning: { cols: [0x4884bc, 0x80b0d0, 0xb8d4d8, 0xecead0, 0xfff4cc], amb: [1.06, 1, 0.9] },
    holy: { cols: [0x140c14, 0x180e18, 0x1c101c, 0x201420, 0x241824], amb: [0.42, 0.34, 0.42] },
    glory: { cols: [0x140c14, 0x180e18, 0x1c101c, 0x201420, 0x241824], amb: [0.76, 0.66, 0.6] },
    court: { cols: [0x343464, 0x74507c, 0xc07078, 0xf4a070, 0xffd48c], amb: [0.78, 0.62, 0.66] },
    dusk: { cols: [0x141838, 0x28285c, 0x503c74, 0x94587c, 0xd4847c], amb: [0.5, 0.46, 0.64] },
    night: { cols: [0x081434, 0x10244c, 0x1c3c68, 0x345c80, 0x648c9c], amb: [0.36, 0.42, 0.64] },
    visit: { cols: [0x0c1c40, 0x183460, 0x2c5480, 0x5080a0, 0x90b8b8], amb: [0.66, 0.6, 0.62] },
    dawn: { cols: [0x34589c, 0x7890b8, 0xc4acb0, 0xf8c898, 0xffe8b0], amb: [0.8, 0.74, 0.76] },
  };
  const skyOf = (n) => (n <= 4 ? 'study' : n <= 6 ? 'honey' : n === 7 ? 'late' : n === 10 ? 'court' : n <= 20 ? (n >= 13 && n !== 18 && n !== 20 ? 'glory' : 'holy') : n <= 22 ? 'dusk'
    : n === 23 ? 'late' : n === 24 ? 'months' : n === 25 ? 'morning' : n <= 27 ? 'night' : n < 38 ? 'visit' : 'dawn');

  // ---------------------------------------------------------------- the writer's room
  const DESK = 208;
  function paintStudy(k) {
    const wall = k.layer(480, 270), desk = k.layer(480, 70);
    const PL = [0xf0c890, 0xd0a070, 0xac7c5c, 0x845c4c, 0x5c4040, 0x3c2c34];
    fill(wall, 0, 0, 480, 270, (x, y) => {
      if (y < 20) return pick([0x7c5444, 0x5c3c38, 0x3c2830, 0x2c1e28], 1 + Math.sin(y / 3) * 0.8 + (vnoise(x / 40, y / 2, 3) - 0.5) * 1.5, x, y);
      if (y > 236) return pick([0x8c6450, 0x64463f, 0x442f34, 0x30222a], 1.4 + (y % 9 === 0 ? 1 : 0) + (vnoise(x / 26, y / 3, 5) - 0.5), x, y);
      return pick(PL, 1.4 + (vnoise(x / 30, y / 18, 1) - 0.5) * 1.5 + (vnoise(x / 5, y / 4, 2) - 0.5) * 0.7 + (y > 222 ? 1.5 : 0) - Math.max(0, 60 - y) / -60, x, y);
    });
    for (const bx of [58, 178, 298, 418]) fill(wall, bx, 14, bx + 13, 32, (x, y) => pick([0x9c6c50, 0x74503f, 0x4c3434, 0x34242c], (x - bx) / 5 + (y > 29 ? 1 : 0), x, y));
    // pigeonholes for scrolls, at the writer's back
    fill(wall, 0, 84, 74, 204, (x, y) => {
      const cx = D.mod(x, 24) - 12, cy = D.mod(y - 84, 24) - 13, here = h2(Math.floor(x / 24), Math.floor((y - 84) / 24)) > 0.24;
      if (Math.abs(cx) > 10 || Math.abs(cy) > 10) return pick([0xb88458, 0x8c6048, 0x60423a], 0.7 + (vnoise(x / 9, y / 2, 7) - 0.5) * 1.6, x, y);
      for (const [dx, dy] of [[-4, 5], [4, 5], [0, -1]]) { const r = Math.hypot(cx - dx, cy - dy); if (here && r < 4) return r < 1.3 ? 0x8c5c48 : pick([0xf8e4b8, 0xd8b888, 0xac8464], r / 2, x, y); }
      return 0x30202a;
    });
    fill(desk, 96, 0, 480, 9, (x, y) => pick([0xe0a870, 0xb87c50, 0x8c5840, 0x603c34], (y < 1 ? 0 : 0.8 + y / 5) + (vnoise(x / 30, y / 1.4, 9) - 0.5) * 1.2, x, y));
    for (const lx of [106, 290, 462]) fill(desk, lx, 9, lx + 10, 60, (x, y) => pick([0xb87c50, 0x8c5840, 0x603c34, 0x442c2c], (x - lx) / 3 + (y < 13 ? 1.4 : 0), x, y));
    return { wall, desk };
  }
  function study(f, s, A, t, v, n) {
    const S = A.study, P = f.at(1);
    f.camera(0); f.layer(S.wall, 1);
    // what he was told stands up behind him, thrown on the wall by the lamp
    const ghosts = (show, list) => { if (show > 0.02) { const Q = shade(f.at(1, { reveal: show, shadow: false }).as('crowd'), 0x583840, 207); for (const [x, k, o] of list) D.person(D.scaled(Q, x, 262, k), x, 262, { who: 'peter', dir: -1, ...o }); } };
    const sway = Math.sin(t * 0.7);
    ghosts(s.track('g1', n === 1 && v > 0.8 ? 1 : 0, 1.4), [[268, 4, { hand: [9, -17 + (sway > 0 ? 1 : 0)], look: 'down' }], [344, 4, { who: 'james', hand: [9, -16 - (sway > 0.3 ? 1 : 0)], look: 'down' }], [420, 4, { who: 'jacob', hand: [9, -17], look: 'down' }]]);
    ghosts(s.track('g2', n === 2 && v > 0.8 ? 1 : 0, 1.4), [[268, 4, { hand: [8, -20 + Math.round(sway)] }], [322, 4, { who: 'marymother', hand: [6, -14] }], [376, 4, { who: 'joanna', hand: [7, -17 - Math.round(sway)] }], [430, 4, { who: 'andrew', hand: [7, -15] }]]);
    const wag = Math.floor(t * 5) % 2;
    D.drawCast(f, s, A.mem, {
      gabrielLuke: { x: 118, y: Math.round(s.track('lukeY', n === 4 ? 225 : 229, 1)), scale: 2, dir: 1, pose: 'stand', look: n === 1 || n === 2 ? (v > 1.4 ? 'up' : 'down') : n === 4 && v > 2 ? 'ahead' : 'down',
        hand: n === 3 ? [12 + wag, -14] : n === 4 && v > 1.5 ? [12, -17] : [10, -14],
        ...(n === 4 && v > 1.5 ? { held: (Q, x, y) => { Q.rect(x - 1, y - 7, 4, 13, 0xf0d8a4); Q.rect(x - 1, y - 7, 1, 13, 0xfff4d0); Q.rect(x - 1, y - 1, 4, 2, 0xb03c38); } } : {}) },
    }, { gabrielLuke: 112 }, { fade: 0.5 });
    f.layer(S.desk, 1, { y: DESK });
    const long = s.track('scrollOut', n === 1 ? 60 : n === 2 ? 110 : n === 3 ? 290 : 34, n === 3 ? 7 : 3), sx = 146;
    for (let x = 0; x < long; x++) for (let y = 0; y < 7; y++) { const writ = y > 1 && y < 6 && y % 2 === 0 && x > 5 && h2(Math.floor(x / 2), y) > 0.3 && D.mod(x, 46) > 5; P.put(sx + x, DESK - 5 + y, writ ? 0x7c5040 : pick([0xfcecc4, 0xecd09c, 0xc8a074], y / 4, x, y)); }
    for (const e of [0, long]) P.ellipse(sx + e, DESK - 5, 5, 5, (x, y) => pick([0xfff0cc, 0xe4c490, 0xb48c68], Math.hypot(x - sx - e + 2, y - DESK + 7) / 2.4, x, y));
    lamp(f, P, t, 222, DESK - 1, 1, 210); f.light(170, 190, 90, 0.5, 1);
  }

  // ---------------------------------------------------------------- a priest's house in the hill country
  const HILL = (x) => 168 - 62 / (1 + Math.exp(-(x - 330) / 46)) + 18 * Math.exp(-(((x - 60) / 120) ** 2)) + Math.sin(x / 31) * 1.6;
  const DOORX = 378, DOORY = 152;
  function paintTerrace(k) {
    const far = k.layer(600, 130), mid = k.layer(600, 120), hill = k.layer(600, 270), house = k.layer(132, 78);
    D.paintRange(far, { ridge: D.ridge(1011, 60, 26, 130, 0.25), cols: [0xe4c4b8, 0xc4a0ac, 0x9c84a0, 0x7c7094], foot: 0xf0d0b4, grain: 34, seed: 1011, light: -1 });
    terraces(mid, { line: (x) => 52 - 26 * Math.exp(-(((x - 130) / 90) ** 2)) + 14 * Math.sin(x / 100), gap: 6, grow: 1.16, seed: 4, cols: [0xe8d49c, 0xb8b480, 0x8c9870, 0x68786a, 0x505c64], wall: [0xf0dcc0, 0xc0a89c, 0x887c8c] });
    terraces(hill, { line: (x) => HILL(x - 50), gap: 13, grow: 1.34, seed: 2, cols: [0xf0e098, 0xc0c068, 0x8ca450, 0x5c8044, 0x40603c, 0x2c4838], wall: [0xfff0d0, 0xdcc0a0, 0xac9088, 0x786878] });
    fill(house, 0, 0, 132, 78, (x, y) => {
      const roof = x < 86 ? 12 : 30; if (y < roof || (y < roof + 5 && y > roof + 1 && false)) return null;
      const side = x < 86 ? 0 : 1.1;
      if (x > 32 && x < 54 && y > 38) { const a = y < 47 ? Math.hypot((x - 43) / 11, (y - 48) / 10) : 0; if (a < 0.86 && x > 33 && x < 53) return pick([0x7c5044, 0x54383c, 0x382834], (y - 40) / 16, x, y); return 0xf8e4c0; }
      if (x > 64 && x < 73 && y > 28 && y < 40) return x === 65 || y === 29 ? 0xf8e4c0 : 0x443038;
      return pick([0xfff0d0, 0xf0d4ac, 0xd0a88c, 0xa48078, 0x74606c], side + 0.6 + (y < roof + 3 ? -0.8 : y < roof + 5 ? 1.8 : 0) + stone(x, y, 7, 13, 1015) * 0.8, x, y);
    });
    const OLIVE = [0xdce0a8, 0xa8b07c, 0x748c64, 0x506c54, 0x384c48];
    return { far, mid, hill, house, fig: D.paintPlant(k, 'oak', 1016, 0.95, [0xe8e090, 0xb0b858, 0x788c44, 0x4c683c, 0x304a38]), ol1: D.paintPlant(k, 'oak', 1017, 0.42, OLIVE), ol2: D.paintPlant(k, 'oak', 1018, 0.5, OLIVE), cyp: D.paintPlant(k, 'cypress', 1019, 0.9) };
  }
  function terrace(f, s, A, t, v, n) {
    const T = A.terrace, P = f.at(1), night = n === 24;
    f.camera(0);
    if (n <= 6) D.shine(f, 96, n === 5 ? 92 : 104, { r: 11, halo: 150 }); else if (n === 25) D.shine(f, 120, 96, { r: 10, halo: 140 }); else D.overcast(f);
    if (night) {
      D.drawStars(f, t, A.stars, 0.8);
      // five moons, one after another: the months she hid herself
      const m = clamp(v / 1.5, 0, 5);
      for (let i = 0; i < 5; i++) { const u = clamp((v - i * 1.1) / 1.6, 0, 1); if (u > 0) D.moon(f, 60 + i * 62, Math.round(122 - Math.sin(u * 1.57) * (46 + Math.sin((i + 0.5) / 5 * 3.1) * 22)), 0.2 + i * 0.2, 9); }
      A.moons = m;
    }
    if (n === 7 || n === 23) D.drawStars(f, t, A.stars, 0.4);
    f.layer(T.far, 0.3, { x: -60, y: 90 }); f.layer(T.mid, 0.6, { x: -60, y: 118 });
    if (n !== 24) D.flock(P, t, 5, 70, 0x6c6078);
    f.layer(T.hill, 1, { x: -50 });
    D.place(f, T.cyp, 466, 142); D.place(f, T.ol1, 236, HILL(236) + 14); D.place(f, T.ol2, 40, HILL(40) + 26); D.place(f, T.ol1, 176, HILL(176) + 36);
    D.place(f, T.house, 400, DOORY);
    const open = s.track('door', night ? 0 : 1, 1.4), lit = s.track('lit', n === 7 || n === 23 || night ? 1 : 0, 1.6);
    if (lit > 0.02) { for (let y = 40; y < 77; y++) for (let x = 34; x < 53; x++) if (y > 47 || Math.hypot((x - 43) / 11, (y - 48) / 10) < 0.86) if (night ? x % 6 === 0 : lit > bayer(x, y)) P.glow(334 + x, 75 + y, [1, 0.72, 0.36], night ? 0.5 : 0.95); for (let y = 30; y < 40; y++) for (let x = 66; x < 73; x++) if (lit > bayer(x, y)) P.glow(334 + x, 75 + y, [1, 0.8, 0.44], 1.1); f.light(400, 112, 34, lit * (night ? 0.3 : 0.7), 1); if (!night) f.light(DOORX, 150, 60, lit * open, 1); }
    D.place(f, T.fig, 284 + Math.round(Math.sin(t * 0.5) * 0.6), HILL(284) + 40);
    const cast = {}, row = 156;
    if (n === 5) { cast.gabrielZach = { x: v < 0.4 ? 376 : 346, y: row, dir: -1, old: true, turban: LINEN }; cast.gabrielElisabeth = { x: v < 1.6 ? 380 : 362, y: row + 1, dir: -1, old: true }; }
    if (n === 6) { cast.gabrielZach = { x: 214, feet: 1, dir: -1, old: true, turban: LINEN, hold: 'staff' }; cast.gabrielElisabeth = { x: 230, dir: -1, old: true }; }
    if (n === 7) { cast.zsit = { person: 'gabrielZach', x: 352, y: row, dir: -1, pose: 'sit', old: true, turban: LINEN, look: 'down' }; cast.esit = { person: 'gabrielElisabeth', x: 404, y: row, dir: -1, pose: 'sit', old: true, look: v > 2 ? 'ahead' : 'down' }; }
    if (n === 23) { cast.zhome = { person: 'gabrielZach', x: v < 0.3 ? 120 : 338, dir: 1, old: true, turban: LINEN, hold: 'staff' }; cast.ewait = { person: 'gabrielElisabeth', x: v > 3 ? 358 : 378, y: row, dir: -1, old: true, hand: v > 4.2 ? [7, -16] : null }; }
    if (n === 25) { cast.eglad = { person: 'gabrielElisabeth', x: v < 0.6 ? 378 : 344, y: row, dir: -1, old: true, look: v > 2 ? 'up' : 'ahead', hand: [3, -12], smile: true }; f.light(344, 140, 60, 0.6 * clamp(v - 1.4, 0, 1), 1); }
    // the path they walk runs along the terrace below the house and up to its door
    const PATH = (x) => Math.round(lerp(HILL(x) + 34, 156, D.smooth ? D.smooth(clamp((x - 230) / 110, 0, 1)) : clamp((x - 230) / 110, 0, 1)));
    for (const c of Object.values(cast)) if (c.y === undefined) delete c.feet;
    D.drawCast(f, s, A.mem, cast, { gabrielZach: 376, gabrielElisabeth: 380, zsit: 352, esit: 404, zhome: 120, ewait: 378, eglad: 378 }, { fade: 0.9, feet: PATH, walk: () => ({ pace: 26, max: 7 }) });
    D.windGrass(P, t, [0, 480, 214, 268], night ? [0x7c9c90, 0x3c5c5c] : [0xf0e8a0, 0x8ca450], { count: 90, seed: 1020 });
  }

  // ---------------------------------------------------------------- the holy place, before the veil
  const VX = [116, 364], FLOOR = 212;
  function paintHoly(k) {
    const L = k.layer(480, 270);
    const BLUE = [0x9cb0f4, 0x6478d0, 0x4450a0, 0x303470, 0x201e48], RED = [0xf89088, 0xcc4c5c, 0x942c4c, 0x64203f, 0x3c1630], VIO = [0xd098e4, 0x9860b8, 0x6c3c8c, 0x482860, 0x2c183f];
    const AU = [0xffe8a0, 0xe0b058, 0xac7c3c, 0x74502c, 0x483028, 0x2c1e24];
    fill(L, 0, 0, 480, 270, (x, y) => {
      if (y >= FLOOR) { // polished dark stone that holds a little of what stands on it
        const p = (y - FLOOR) / 58, r = Math.floor(Math.sqrt(p) * 4), wide = 58 + r * 20, u = (x - 240) / (1 + p * 0.55), sheen = Math.exp(-(((x - 240) / 80) ** 2)) * (1 - p) * 1.5;
        return pick([0xc09890, 0x8c6470, 0x5c4454, 0x3f2f44, 0x281f32], 2.8 - sheen + (h2(Math.floor(u / wide + (r % 2) / 2), r) - 0.5) * 0.9 + (D.mod(u + (r % 2) * wide / 2, wide) < 1.2 || Math.sqrt(p) * 4 - r < 0.07 ? 1 : 0), x, y);
      }
      if (x < VX[0] || x >= VX[1]) { // walls sheathed in gold, in tall panels with palms beaten on them
        const w = x < VX[0] ? VX[0] - x : x - VX[1], m = D.mod(w, 38), px = m - 20, py = D.mod(y, 72) - 40;
        if (w < 12) return pick(AU, 0.6 + Math.abs(w - 4) / 3 + (y % 24 === 0 ? 1.6 : 0), x, y);
        const stem = Math.abs(px) < 1.4 && py > -8 && py < 26, frond = Math.abs(px) < 14 && [-16, -11, -6].some((q, i) => Math.abs(py - q - (px * px) / (9 + i * 3) + Math.abs(px) * 0.5) < 1.1) ;
        return pick(AU, 2.1 + w / 110 + (m < 2 ? 1.6 : m < 3.5 ? -1 : 0) + (stem || frond ? -1.3 : 0) + (vnoise(x / 9, y / 14, 21) - 0.5) + (y < 26 ? 1.2 : 0), x, y);
      }
      // the veil: heavy folds, three dyes and fine linen, worked with gold
      const u = x - VX[0], fold = Math.sin(u / 7.4 + Math.sin(y / 60 + u / 50) * 0.9) + Math.sin(u / 19 + 1) * 0.6, hem = FLOOR - 3 + Math.round(Math.sin(u / 7.4) * 1.6);
      if (y > hem) return 0x241824;
      if (y < 12) return pick(AU, 1 + Math.abs(y - 5) / 3, x, y);
      const band = y > hem - 12 && y < hem - 3 ? 1 : 0; if (band) return pick(AU, 1.6 + fold * 0.9 + (Math.floor((u + y) / 4) % 2 ? 0.8 : -0.4), x, y);
      const dye = D.mod(Math.floor((u + Math.sin(y / 40) * 2) / 31), 4), list = [BLUE, VIO, RED, VIO][dye];
      const near = Math.abs(D.mod(u + Math.sin(y / 40) * 2, 31) - 15) > 13.6;
      return pick(near ? [0xfff4dc, 0xe4d0c0, 0xac9498, 0x746478] : list, (near ? 1 : 1.7) + fold * 0.95 + clamp((70 - y) / 80, 0, 1) * 1.3, x, y);
    });
    const H = D.paintHolyPlace(k);
    return { L, lampstand: H.lampstand, table: H.table, incense: H.incense };
  }
  function holy(f, s, A, t, v, n) {
    const O = A.holy, P = f.at(1), Z = 168, G = 300;
    f.camera(0); f.layer(O.L, 1);
    // the words, worked in gold thread on the veil
    const word = (key, on, draw) => { const k = s.track(key, on ? 1 : 0, 1.6); if (k > 0.02) draw(gilt(f.at(1, { reveal: k, shadow: false }).as('vision'), GOLD, 1), k); };
    const fig = (Q, x, y, k, o) => D.person(D.scaled(Q, x, y, k), x, y, o);
    word('w13', n === 13 && v > 2, (Q) => { fig(Q, 186, 148, 3, { who: 'joanna', dir: 1, look: 'down', hold: 'baby', hand: [5, -14] }); });
    word('w14', n === 14 && v > 0.6, (Q) => { for (let i = 0; i < 7; i++) fig(Q, 144 + i * 32, 148 - Math.round(Math.abs(Math.sin(t * 1.6 + i)) * 3), 2, { who: i % 2 ? 'joanna' : 'peter', dir: i < 3 ? 1 : -1, hand: [6, -21] }); });
    word('w15', n === 15 && v > 0.6, (Q) => { fig(Q, 186, 150, 3, { who: 'baptist', dir: 1, look: 'up' }); for (let i = 0; i < 60; i++) { const y = 26 + D.mod(h2(i, 3) * 120 + t * 14, 120); Q.rect(186 + (h2(i, 4) - 0.5) * 70, y, 1, 4, 0); } });
    word('w16', n === 16 && v > 0.4, (Q) => { for (let i = 0; i < 9; i++) fig(Q, 136 + i * 26, 134 + (i % 2) * 16, 2, { who: i % 3 ? 'peter' : 'joanna', dir: v > 1.6 + i * 0.25 ? 1 : -1, look: v > 1.6 + i * 0.25 ? 'up' : 'down' }); });
    word('w17', n === 17 && v > 0.4, (Q) => { fig(Q, 296 + Math.round(clamp(v / 8, 0, 1) * 30), 150, 3, { who: 'elijah', dir: 1, hold: 'staff', pose: 'walk', frame: t * 3 }); const near = Math.round(clamp((v - 1.4) / 2.6, 0, 1) * 13); fig(Q, 150 + near, 150, 2, { who: 'peter', dir: 1, hand: [7, -13] }); fig(Q, 206 - near, 150, 1, { who: 'son', dir: -1, hand: [7, -14] }); });
    D.place(f, O.lampstand, 70, 236); D.drawLamps(P, t, 70, 236); f.light(70, 172, 120, 0.8, 1);
    D.place(f, O.table, 420, 236);
    D.place(f, O.incense, 240, 224);
    const smoke = s.track('incense', n >= 9 ? 1 : 0, 2.4); A.incense = n === 9 && v < 1.6 ? 0 : smoke;
    if (A.incense > 0.05) { for (let i = 0; i < 6; i++) P.glow(236 + i * 1.6, 179 - (i % 2), [1, 0.55, 0.25], 1.1); f.light(240, 176, 70, 0.7 * A.incense, 1); }
    const come = s.track('angel', n >= 11 && n <= 19 ? 1 : n === 20 && v < 4 ? 1 : 0, 2.2);
    A.come = come;
    if (come > 0.02) { f.light(G, 186, 190, come * (n === 19 ? 1.5 : n === 18 ? 0.8 : n === 20 ? 0.6 : 1.05), 1); f.light(G, 196, 60, come * 0.8, 1); }
    const cast = {};
    cast.zholy = { person: 'gabrielZach', old: true, turban: LINEN, scale: 2, y: 238, dir: 1,
      x: n === 8 ? (v < 0.3 ? 20 : 120) : n === 9 ? 206 : n === 11 ? 206 : n === 12 ? 150 : Z,
      pose: n === 13 && v < 2 ? 'kneel' : 'stand', backward: n === 12,
      hold: n === 8 || (n === 9 && v < 1.6) ? 'censer' : undefined, look: n >= 14 && n <= 17 ? 'up' : 'ahead',
      hand: n === 9 && v >= 1.6 ? [6, -17] : n === 12 ? [6, -20] : n === 18 ? [8, -15] : n === 20 ? (v > 1.6 ? [3, -21] : [6, -15]) : null };
    if (n >= 11) cast.gabrielAngel = { scale: 2, x: G, y: 236, dir: -1, figure: 'angel', hand: n === 13 ? [8, -16] : n === 14 || n === 16 ? [7, -21] : n === 19 ? [5, -23] : n === 20 ? [9, -18] : null, fade: 2 };
    if (n === 20 && v > 4) delete cast.gabrielAngel;
    D.drawCast(f, s, A.mem, cast, { zholy: 20, gabrielAngel: G }, { fade: 0.8, walk: () => ({ pace: 34, max: 4 }), wind: 0.2 });
    f.light(cast.zholy.x, 206, 56, 0.4, 1);
  }

  // ---------------------------------------------------------------- the people outside
  const TOP = 190;
  function paintCourt(k) {
    const L = k.layer(560, 270), M = [0xfff4e0, 0xf4d8c4, 0xd4aca8, 0xa88494, 0x786480, 0x504868], AU = [0xffeca8, 0xe8b860, 0xb0803c, 0x744c30];
    fill(L, 0, 40, 560, 270, (x, y) => {
      const sx = x - 280, a = Math.abs(sx);
      if (y >= 226) { const p = (y - 226) / 44, r = Math.floor(Math.sqrt(p) * 4), wide = 40 + r * 22, u = sx / (1 + p); return pick(M, 2.5 - Math.exp(-((sx / 90) ** 2)) + (h2(Math.floor(u / wide + (r % 2) / 2), r + 31) - 0.5) + (D.mod(u + (r % 2) * wide / 2, wide) < 1.2 || Math.sqrt(p) * 4 - r < 0.07 ? 1 : 0) + p * 0.8, x, y); }
      if (y >= TOP) { const i = Math.floor((y - TOP) / 4), half = 78 + i * 13; if (a < half) return pick(M, (D.mod(y - TOP, 4) < 1 ? 0 : 1.5 + D.mod(y - TOP, 4) * 0.4) + (h2(Math.floor((sx + i * 17) / 30), i) - 0.5) * 0.7 + (sx > half - 5 ? 1 : 0), x, y); if (a > 176) return pick(M, 2.6 + stone(x, y, 9, 26, 37) + (y < TOP + 3 ? -1.6 : 0), x, y); return pick(M, 3.2 + stone(x, y, 9, 26, 38), x, y); }
      const wing = a < 178 && y > 148; const body = a < 118 && y > 66; if (!wing && !body) return null;
      if (!body) return pick(M, (sx > 0 ? 2.6 : 1.6) + (y < 151 ? -1.5 : y < 154 ? 1 : 0) + stone(x, y, 10, 28, 33), x, y);
      if (y < 84) { if (y < 72) return a % 12 < 7 ? pick(AU, 0.8 + (sx > 0 ? 0.8 : 0), x, y) : null; return pick(M, (y < 74 ? 0 : y > 80 ? 2.6 : 1.1) + (sx > 60 ? 0.8 : 0), x, y); }
      // four half-columns and the great door between them
      const door = a < 27 && y > 98; if (door) return a > 22 || y < 104 ? pick(AU, 0.6 + (a > 24 || y < 101 ? 1 : 0), x, y) : pick([0x5c3444, 0x3c2438, 0x281a30], (y - 104) / 40 + (a < 1 ? 1 : 0), x, y);
      for (const c of [-92, -48, 48, 92]) { const d = sx - c; if (Math.abs(d) < 10) { if (y < 92) return pick(AU, 0.5 + Math.abs(d) / 7, x, y); if (y > 184) return pick(M, 0.6 + d / 9, x, y); return pick(M, 1.4 + d / 6 + Math.cos(d * 1.6) * 0.5, x, y); } if (d >= 10 && d < 15) return pick(M, 3.4, x, y); }
      return pick(M, 2.2 + (sx > 0 ? 0.4 : 0) + stone(x, y, 12, 30, 34), x, y);
    });
    return { L };
  }
  function court(f, s, A, t, v, n) {
    const C = A.court, P = f.at(1), out = n === 22;
    f.camera(0); D.overcast(f);
    if (n !== 10) D.drawStars(f, t, A.stars, n === 22 ? 0.8 : 0.4);
    f.layer(C.L, 1, { x: -40 });
    D.flock(P, t, 5, 100, 0x503c5c);
    const glow = n === 10 ? 1 : out ? 0.9 : 0.35;
    const g = s.track('doorGlow', glow, 2);
    for (let y = 104; y < TOP; y++) for (let x = -21; x < 22; x++) { const k = g * lerp(0.3, 1, (y - 104) / 86) * (Math.abs(x) < 1 ? 0.7 : 1) + (bayer(x + 60, y) - 0.5) * 0.08; P.glow(240 + x, y, [1, 0.62 + (y - 104) / 500, 0.3], k); }
    f.light(240, 186, 130, g * (out ? 0.25 : 0.9), 1);
    D.drawCrowd(f, s, A.mem, 'praying', 44, (i) => {
      const side = i % 2 ? 1 : -1, x = Math.round(240 + side * (out ? 30 : 16) + side * h2(i, 41) * (out ? 170 : 176)), y = Math.round(226 + h2(i, 42) * 34);
      const o = { x, y, scale: 1, dir: -side };
      if (n === 10) return { ...o, pose: i % 3 ? 'kneel' : 'stand', look: i % 4 ? 'down' : 'up', hand: i % 3 ? [5, -13] : [5, -20] };
      if (n === 21) return { ...o, ...D.idle(t, i, i % 3 ? -side : side) };
      return { ...o, look: 'up', hand: v > 3 && i % 5 === 0 ? [6, -20] : null };
    }, { dur: 1.6 });
    if (out) {
      const sway = Math.sin(t * 2.6);
      D.drawCast(f, s, A.mem, { zout: { person: 'gabrielZach', old: true, turban: LINEN, scale: 1, x: 240, y: Math.round(s.track('zoutY', v < 0.3 ? 192 : 210, 2.6)), dir: Math.floor(v / 1.6) % 2 ? 1 : -1, hand: v > 2.2 ? [7, -17 - Math.round(sway * 3)] : null } }, { zout: 240 }, { fade: 0.8 });
      f.light(240, 196, 30, 0.45, 1);
    }
  }

  // ---------------------------------------------------------------- Mary's room in the rock at Nazareth
  const HOLE = (x, y) => { const dx = (x - 318) / (95 - Math.max(0, y - 130) * 0.06), dy = (y - 142) / 88; return Math.hypot(dx, dy) + (vnoise(x / 17, y / 13, 51) - 0.5) * 0.2; };
  function paintCave(k) {
    const L = k.layer(480, 270), far = k.layer(420, 90), near = k.layer(420, 90);
    const R = [0xe8d4c8, 0xb4a4b8, 0x8080a4, 0x585c88, 0x3c4068, 0x26284a, 0x181a34];
    fill(L, 0, 0, 480, 270, (x, y) => {
      const h = HOLE(x, y), foot = 214 + Math.sin(x / 40) * 2;
      if (y < foot && h < 1) return null;
      if (y >= foot) { const p = (y - foot) / 56, d = Math.abs(x - 300) / (90 + p * 110); return pick(R, 1.7 + clamp(d, 0, 1.6) * 1.5 + (vnoise(x / 30, y / 5, 53) - 0.5) * 1.4 + (h2(x, y) > 0.985 ? -1 : 0) + p * 0.6, x, y); }
      const out = (h - 1) * 90; // rock hewn with a pick: slanting strokes, the edge catching the sky
      const fx = x + (vnoise(x / 30, y / 30, 57) - 0.5) * 40, fy = y + (vnoise(x / 30, y / 30, 58) - 0.5) * 40, cell = h2(Math.floor((fx + fy * 0.4) / 34), Math.floor((fy - fx * 0.25) / 22)); // broken faces of rock, with pick marks
      const cut = (cell - 0.5) * 1.1 + (h2(Math.floor((x + y * 0.6) / 5), Math.floor(y / 5)) > 0.86 && D.mod(y, 5) < 2 ? 0.8 : 0);
      return pick(R, (out < 2.5 ? 0.2 : 1.8 + clamp(out / 70, 0, 1) * 2.3) + cut + (vnoise(x / 34, y / 26, 55) - 0.5) * 1.1 + (y < 40 ? 0.6 : 0), x, y);
    });
    // a niche with jars in it, hewn at the back
    fill(L, 26, 130, 92, 176, (x, y) => { const d = Math.hypot((x - 59) / 33, Math.min(0, y - 152) / 22); return y > 172 ? 0x8080a4 : d < 1 ? pick([0x3c4068, 0x26284a, 0x181a34], 0.6 + (x - 26) / 40, x, y) : null; });
    D.paintJar(L, 44, 173, 22); D.paintJar(L, 72, 173, 16);
    D.paintRange(far, { ridge: D.ridge(1061, 34, 24, 90, 0.3), cols: [0xa8c4cc, 0x7c9cb4, 0x5c7c9c, 0x446484], grain: 26, seed: 1061 });
    D.paintRange(near, { ridge: (x) => 44 - 16 * Math.exp(-(((x - 150) / 70) ** 2)) + Math.sin(x / 21) * 2, cols: [0x7ca09c, 0x507884, 0x38586c, 0x284258], grain: 34, seed: 1062 });
    D.paintVillage(near, { x0: 106, x1: 186, base: (x) => 46 - 8 * Math.exp(-(((x - 150) / 60) ** 2)), cols: [0xe0dcd4, 0x9cacb8, 0x6c809c, 0x485c7c], rows: 3, seed: 1063, lit: 0.3 });
    return { L, far, near };
  }
  function cave(f, s, A, t, v, n) {
    const C = A.cave, P = f.at(1), M = 158;
    f.camera(0); D.overcast(f);
    const dawn = n === 38 && v > 3;
    D.drawStars(f, t, A.stars, n === 33 ? 1 : 0.7); if (n === 33) D.drawStars(f, t + 9, A.stars2, s.track('ever', 1, 4));
    if (n === 38) D.shine(f, 356, Math.round(s.track('sunrise', dawn ? 128 : 170, 5)), { r: 10, halo: 130 });
    const dim = 1 - 0.5 * s.track('dim', n >= 28 && n < 38 ? 1 : 0, 2);
    f.layer(C.far, 0.2, { x: 90, y: 118, tint: [dim, dim, dim] }); f.layer(C.near, 0.5, { x: 130, y: 136, tint: [dim, dim, dim] });
    if (n === 36) { const k = clamp(v - 1, 0, 1); f.light(0, 0, 1, 0, 1); for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1], [0, 2], [1, 2]]) P.glow(342 + dx, 146 + dy, [1, 0.84, 0.44], 1.5 * k); f.light(343, 148, 46, k * 1.3, 1); }
    // the messenger, a star that comes down over the town
    const a26 = clamp((v - 0.6) / 6, 0, 1);
    if (n === 26) { const x = lerp(260, 330, a26), y = lerp(62, 158, a26 * a26); for (let i = 0; i < 26; i++) { const u = i / 26, xx = x - (330 - 260) * u * 0.3, yy = y - u * 34; if (h2(i, Math.floor(t * 9)) > u * 0.8) P.glow(xx, yy, [1, 0.95, 0.8], 1.2 - u); } P.ellipse(x, y, 2, 3, (px, py) => { P.glow(px, py, [1, 0.98, 0.86], 1.4); return undefined; }); f.light(x, y, 90, 0.9, 1); }
    f.layer(C.L, 1);
    // what the angel says, in light upon the rock
    const word = (key, on, draw) => { const k = s.track(key, on ? 1 : 0, 1.6); if (k > 0.02) draw(gilt(f.at(1, { reveal: k, shadow: false }).as('vision'), [1, 0.84, 0.5], 0.9)); };
    word('n31', n === 31 && v > 1, (Q) => D.person(D.scaled(Q, 136, 158, 2), 136, 158, { who: 'joanna', dir: 1, look: 'down', hold: 'baby', hand: [5, -14] }));
    word('n32', n === 32 && v > 1, (R) => { const Q = D.shapes({ put(x, y, c) { R.put(x + 62, y + 42, c); }, glow() {}, as: () => Q }); // David's throne, empty
      Q.rect(56, 40, 5, 74, 0); Q.rect(58, 80, 46, 5, 0); Q.rect(99, 80, 5, 34, 0); Q.rect(60, 60, 3, 22, 0); Q.rect(66, 66, 34, 3, 0); Q.rect(46, 114, 70, 5, 0); Q.rect(38, 120, 86, 5, 0); Q.ellipse(58, 38, 4, 4, 0);
      for (let i = 0; i < 5; i++) Q.line(72 + i * 5, 56, 72 + i * 5 + (i % 2 ? -2 : 2), i % 2 ? 48 : 44, 0); Q.rect(71, 56, 23, 4, 0); });
    lamp(f, P, t, 112, 214, n >= 28 && n < 38 ? 0.4 : 0.9, 110);
    const come = s.track('gab', n >= 28 && !(n === 38 && v > 2.6) ? 1 : 0, 1.8); A.nazCome = come;
    const over = s.track('over', n === 35 ? 1 : 0, 3); A.over = over;
    f.warmColor = [1, 0.74, 0.4];
    if (come > 0.02) { f.light(262, 170, 260, come * (n === 28 ? 1.9 : 1.5), 1); f.light(120, 90, 150, come * 0.7, 1); }
    const rise = s.track('riseLight', dawn ? 1 : 0, 4); if (rise > 0.02) f.light(250, 240, 210, rise * 1.1, 1);
    if (over > 0.02) f.light(M, 176, 130, over * 1.1, 1);
    const cast = { nmary: { person: 'mary', scale: 2, x: n === 29 && v > 0.4 ? 140 : M, y: 238, dir: 1, backward: true, pose: n <= 27 ? 'sit' : n === 38 && v > 1 ? 'kneel' : 'stand', look: n <= 27 ? 'down' : n === 35 ? 'up' : n === 36 || n === 29 ? 'down' : 'ahead',
      hand: n <= 27 ? [6, -11 - (Math.floor(t * 2) % 2)] : n === 29 ? [3, -15] : n === 34 ? [7, -15] : n === 35 ? [6, -14] : n === 38 ? [4, -14] : null, smile: n >= 37,
      ...(n <= 27 ? { held: (Q, x, y) => { Q.line(x, y, x, y + 10 + (Math.floor(t * 2) % 2) * 2, 0xf4ecdc); Q.rect(x - 1, y + 10 + (Math.floor(t * 2) % 2) * 2, 3, 4, 0xb87c50); } } : {}) } };
    if (n === 27) { cast.jpass = { person: 'nazjoseph', scale: 1, x: v < 0.3 ? 236 : 372, y: 213, dir: 1, hold: 'wood' }; f.light(lerp(236, 372, clamp(v / 5, 0, 1)), 196, 60, 1.6, 1); }
    if (n >= 28 && !(n === 38 && v > 2.6)) cast.gangel = { person: 'gabrielAngel', figure: 'angel', scale: 2, x: n === 28 && v < 0.4 ? 336 : 262, y: 236, dir: -1, hand: n === 28 ? [6, -21] : n === 30 ? [9, -15] : n === 32 ? [8, -20] : n === 35 ? [5, -23] : n === 37 ? [6, -20] : null, look: n === 37 ? 'up' : 'ahead', fade: 1.4 };
    if (n === 36) cast.gangel.dir = v > 0.6 ? 1 : -1, cast.gangel.hand = v > 0.8 ? [8, -20] : null;
    D.drawCast(f, s, A.mem, cast, { nmary: M, jpass: 236, gangel: 336 }, { fade: 0.9, walk: () => ({ pace: 40, max: 4 }), wind: 0.3 });
    f.light(M, 208, 60, 0.35, 1);
  }

  D.scene({
    id: 'gabriel',
    textArea: 'top',
    verses: {
      '1:1': 'Night, one lamp, and a man at a long table with an open scroll. On the wall behind it stand the shadows of the others who wrote.',
      '1:2': 'The shadows change to the people who saw it all, telling him with their hands.',
      '1:3': 'Luke bends down and writes, and the scroll runs out along the whole table.',
      '1:4': 'He rolls it up, ties it with a red cord, and holds it out to his friend.',
      '1:5': 'Evening gold on the terraces of Judaea. Zacharias and Elisabeth come out of a stone house on the hill.',
      '1:6': 'They walk the terrace path side by side.',
      '1:7': 'Dusk. The two old people sit on either side of a lit and quiet doorway.',
      '1:8': 'Zacharias comes in alone with a pan of coals, small before the great veil.',
      '1:9': 'He lays incense on the golden altar, and the smoke goes up.',
      '1:10': 'Outside at sunset the whole crowd kneels before the temple door.',
      '1:11': 'Light on the right side of the altar, and someone is standing in it.',
      '1:12': 'Zacharias goes back step by step, his hand before his face.',
      '1:13': 'The angel holds out a hand. On the veil, in gold thread, a woman holds a child.',
      '1:14': 'Small golden people dance across the folds.',
      '1:15': 'A man stands on the veil with light raining down on him.',
      '1:16': 'A row of golden people turn round, one after another, and look up.',
      '1:17': 'One goes ahead with a staff; behind him a father and a child reach for each other.',
      '1:18': 'The gold fades. The old man holds out his empty hands.',
      '1:19': 'The angel lifts his arm, and the whole room blazes.',
      '1:20': 'Zacharias opens his mouth, and puts his hand to it. The angel is gone.',
      '1:21': 'The stars are coming out, and the people look at the door and at one another.',
      '1:22': 'He comes out on the steps in the lamplight and speaks with his hands.',
      '1:23': 'He climbs the hill path home, and Elisabeth goes out to meet him.',
      '1:24': 'The door is shut. Over the dark terraces five moons rise, one after another, each fuller than the last.',
      '1:25': 'Morning. She comes out with her hand on her belly, and lifts up her face.',
      '1:26': 'From a dark room in the rock: a light, like a falling star, comes down over Nazareth.',
      '1:27': 'Mary sits spinning by her lamp. Joseph goes by outside with wood on his shoulder.',
      '1:28': 'The angel comes in, and the dark rock lights up all round.',
      '1:29': 'She draws back, a hand to her heart, and looks at the floor.',
      '1:30': 'He holds out his hand to her.',
      '1:31': 'On the rock wall, in light, a mother with a newborn son.',
      '1:32': 'The throne of David stands empty on the wall, a crown above it.',
      '1:33': 'Outside, the stars come out behind the stars, without end.',
      '1:34': 'Mary asks her question.',
      '1:35': 'A soft brightness comes down over her like a cloud.',
      '1:36': 'He points out to the hills, where one far window is alight.',
      '1:37': 'The angel looks up, and she begins to smile.',
      '1:38': 'She kneels. The angel is gone, and the sun comes up in the mouth of the cave.',
    },
    setup(k) {
      return { mem: {}, study: paintStudy(k), terrace: paintTerrace(k), holy: paintHoly(k), court: paintCourt(k), cave: paintCave(k), stars: D.makeStars(130, 520, 150), stars2: D.makeStars(1500, 520, 150) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { study: 200, terrace: 150, holy: 200, court: 180, cave: 176 }[where], 2);
      f.haze = where === 'holy' || where === 'cave' ? 0.12 : 0.09; f.wash = 0.5;
      ({ study, terrace, holy, court, cave })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'study') for (let i = 0; i < 26; i++) { const u = D.mod(h2(i, 71) + t * 0.02, 1); f.add(150 + h2(i, 72) * 200 + Math.sin(t * 0.4 + i) * 8, 190 - u * 130, 0.2, 0.14, 0.07); }
      if (A.where === 'holy') {
        if (A.incense > 0.05) D.rise(f, t, 240, 176, 4 + A.incense * 3, A.incense * (n >= 13 && n <= 17 ? 0.6 : 1), n === 20 ? -30 : 12, 0xf0dcd0);
        if (A.come > 0.02) D.shaft(f, t, 300, 234, A.come * (n === 19 ? 0.95 : 0.55), { spread: n === 19 ? 74 : 40, lean: 30, color: 0xfff0c0 });
      }
      if (A.where === 'court') D.rise(f, t, 240, 66, 9, 0.9, 60, n === 10 ? 0xfcd4b0 : 0x9c84a4);
      if (A.where === 'cave') {
        if (A.nazCome > 0.02) for (let i = 0; i < 40; i++) { const u = D.mod(h2(i, 73) + t * 0.05, 1); const a = A.nazCome * Math.sin(u * 3.1) * 0.6; f.add(262 + (h2(i, 74) - 0.5) * 120, 232 - u * 150, a, a * 0.85, a * 0.5); }
        if (A.over > 0.02) D.shaft(f, t, 158, 238, A.over * 0.9, { spread: 62, lean: 0, color: 0xfff8e4 });
      }
    },
  });
})(globalThis.Diorama);
