// Matthew 9. A dark stone house with one great arch standing open on the lake: the man carried in out of the light walks back out
// into it, and later two blind men get that same picture back. A sunken road under old sycamores, where Matthew is called and
// a woman reaches for a hem. Matthew's table under a vine at lamplight. A girl's room by moonlight. Then the whole country, gold.
// Its own: the same doorway seen three times (shining, unseen, seen), and hills lighting up one after another.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, mixc } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (n) => (n <= 8 || (n >= 28 && n <= 31) ? 'arch' : n === 9 || (n >= 19 && n <= 22) || n === 27 || (n >= 32 && n <= 34) ? 'road'
    : n <= 18 ? 'vine' : n <= 26 ? 'chamber' : 'harvest');
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];

  D.PEOPLE.palsied = { ...D.PEOPLE.lot, cloth: [0x9cb878, 0x6c8c5c, 0x445c48] };
  D.PEOPLE.bearer = { ...D.PEOPLE.japheth, cloth: [0xd08058, 0xa45c44, 0x703c38] };
  D.PEOPLE.bearer2 = { ...D.PEOPLE.shem, cloth: [0x78a0a8, 0x54788c, 0x385468] };
  D.PEOPLE.scribeA = { ...D.PEOPLE.nahor, cloth: [0x6c68a0, 0x4c4880, 0x34305c] };
  D.PEOPLE.scribeB = { ...D.PEOPLE.terah, cloth: [0x885078, 0x64385c, 0x442844] };
  D.PEOPLE.ruler = { ...D.PEOPLE.haran, cloth: [0xb84c54, 0x883444, 0x5c2434] };
  D.PEOPLE.hemwoman = { ...D.PEOPLE.jochebed, cloth: [0xa8c0b0, 0x7c9890, 0x546c6c] };
  D.PEOPLE.maid = { ...D.PEOPLE.daughter, cloth: [0xfcf4e4, 0xe0d0c4, 0xb09ca0] };
  D.PEOPLE.blindA = { ...D.PEOPLE.jared, cloth: [0x5088b8, 0x346494, 0x24446c] };
  D.PEOPLE.blindB = { ...D.PEOPLE.methuselah, cloth: [0x8c9878, 0x68745c, 0x485044] };
  D.PEOPLE.dumbman = { ...D.PEOPLE.seth, cloth: [0x988ca8, 0x6c6480, 0x48445c] };
  const WHITE = [0xfcf4e0, 0xd0c0a8];

  const SKIES = {
    morning: { cols: [0x3c78b0, 0x6ca4c8, 0xa8ccd4, 0xf0e4c0, 0xffecb8], amb: [0.98, 0.94, 0.88] },
    doubt: { cols: [0x40648c, 0x6c8ca4, 0x9cb0b4, 0xc8c8b8, 0xd8d0b8], amb: [0.72, 0.78, 0.88] },
    glory: { cols: [0x6c8cb0, 0xb8b8a8, 0xf4d490, 0xffe498, 0xfff4c8], amb: [1.1, 0.98, 0.8] },
    leafy: { cols: [0xa8c468, 0xccdc80, 0xe8ec9c, 0xf8f4b4, 0xfff8c8], amb: [1.02, 0.98, 0.84] },
    amber: { cols: [0xb07040, 0xd89850, 0xf4bc68, 0xffd888, 0xffecac], amb: [0.98, 0.78, 0.62] },
    violet: { cols: [0x38305c, 0x604878, 0x946888, 0xc88888, 0xe8b090], amb: [0.64, 0.56, 0.72] },
    ember: { cols: [0x542c44, 0x8c4448, 0xc86c4c, 0xf0985c, 0xffc47c], amb: [0.84, 0.62, 0.6] },
    lamplight: { cols: [0x24244c, 0x4c3c68, 0x945c70, 0xe08c64, 0xfcc47c], amb: [0.74, 0.6, 0.62] },
    deepening: { cols: [0x141838, 0x282850, 0x4c3c64, 0x885468, 0xc07864], amb: [0.6, 0.52, 0.62] },
    moon: { cols: [0x081028, 0x10204c, 0x1c386c, 0x34588c, 0x5c80a4], amb: [0.54, 0.62, 0.86] },
    waking: { cols: [0x34508c, 0x7884ac, 0xd8a8a0, 0xfccc90, 0xffecb8], amb: [0.98, 0.86, 0.8] },
    spread: { cols: [0x182048, 0x383468, 0x745078, 0xc87874, 0xf8b078], amb: [0.7, 0.62, 0.74] },
    dim: { cols: [0x141c30, 0x1c2840, 0x283850, 0x384860, 0x44546c], amb: [0.42, 0.46, 0.58] },
    ripe: { cols: [0x4884b4, 0x88b4c4, 0xd4d4b0, 0xf8dc94, 0xffecb0], amb: [1.04, 0.96, 0.8] },
    compassion: { cols: [0x5c6c98, 0xa090a0, 0xe0b090, 0xfccc88, 0xffe4a4], amb: [0.96, 0.84, 0.76] },
    plenty: { cols: [0x6c5078, 0xb87078, 0xf09c60, 0xffc868, 0xffe898], amb: [1.04, 0.82, 0.62] },
  };
  const skyOf = (n) => (n <= 2 ? 'morning' : n <= 5 ? 'doubt' : n === 6 ? 'morning' : n <= 8 ? 'glory' : n === 9 ? 'leafy' : n <= 14 ? 'lamplight' : n === 15 ? 'lamplight'
    : n <= 18 ? 'deepening' : n <= 22 ? 'amber' : n <= 24 ? 'moon' : n === 25 ? 'waking' : n === 26 ? 'spread' : n === 27 ? 'violet' : n <= 29 ? 'dim' : n <= 31 ? 'glory'
    : n === 33 ? 'amber' : n <= 34 ? 'ember' : n === 35 ? 'ripe' : n === 36 ? 'compassion' : 'plenty');

  // ---------------------------------------------------------------- the arch
  const FLOOR = 212, OPEN = [128, 388];
  function paintArch(k) {
    const wall = k.layer(560, FLOOR + 1), floor = k.layer(560, 270 - FLOOR), shore = k.layer(620, 130);
    D.paintArchway(wall, { x0: OPEN[0] + 40, x1: OPEN[1] + 40, spring: 156, rise: 118, floor: FLOOR + 1, ring: 19, seed: 91, cols: [0xffdc9c, 0xbc8c70, 0x84606c, 0x54445c, 0x342e48, 0x201e34] });
    for (let y = 0; y < floor.h; y++) for (let x = 0; x < 560; x++) {
      const p = y / floor.h, sx = x - 40, l = OPEN[0] + 4 - p * 86, r = OPEN[1] - 4 - p * 10;         // the day lying on the flags, falling toward us and to the left
      const edge = Math.min(sx - l, r - sx) / 16, lit = clamp(edge + 0.5, 0, 1) * (1 - p * 0.45);
      const row = Math.floor(Math.pow(p, 0.62) * 5), wide = 46 + row * 16, u = (x - 280) / (1 + p * 0.5) + 280 + (row % 2) * wide / 2;
      const joint = Math.abs(D.mod(u, wide)) < 1.2 || Math.pow(p, 0.62) * 5 - row < 0.09;
      let tone = 4.2 - lit * 3.9 + (h2(Math.floor(u / wide), row) - 0.5) * 0.9 + (vnoise(x / 9, y / 3, 92) - 0.5) * 0.8 + (joint ? 1 : 0);
      if (y < 2) tone = lit > 0.4 ? 0 : 4;
      floor.put(x, y, pick([0xffe8b0, 0xecc088, 0xb88c74, 0x7c606c, 0x4c4058, 0x2e2840], tone, x, y));
    }
    D.paintLand(shore, {
      top: 140, line: (x) => 193 - 18 * Math.exp(-(((x - 520) / 120) ** 2)) + Math.sin(x / 31) * 2, bottom: 250, seed: 93,
      cols: [0xe0dc8c, 0xb4c468, 0x84a450, 0x5c8444], marks: [['grass', 14, [0xecec9c, 0xa0b858, 0x54783c]]],
      over: (x, y) => D.trail(x, y, 203 - 14 * Math.exp(-(((x - 520) / 130) ** 2)) + Math.sin(x / 31) * 2, 4, [0xf8e4b0, 0xd8b47c], 94),
    });
    const far = k.layer(620, 120);
    D.paintRange(far, { ridge: (x) => D.ridge(95, 82, 46, 88, 0.5)(x) - 34 * Math.exp(-(((x - 250) / 70) ** 2)), cols: [0xd8dce0, 0xa8bcd0, 0x809cbc, 0x6480a8], foot: 0xe8dcc0, grain: 20, snow: 9, seed: 95 });
    return { wall, floor, shore, far };
  }
  function pallet(P, x, y, rolled) {
    if (rolled) { for (let d = -13; d <= 13; d++) for (let j = -4; j <= 4; j++) if (Math.abs(d) < 13 - Math.abs(j) * 0.4) P.put(x + d, y + j, j < -2 ? 0xf0c890 : (d + 40) % 7 < 2 ? 0x8c4c44 : j > 2 ? 0x845c48 : 0xc89868); return; }
    for (let d = -40; d <= 40; d++) { P.put(x + d, y, 0xf4d8a4); P.put(x + d, y + 1, (d + 80) % 12 < 4 ? 0xa85848 : 0xd8ac78); P.put(x + d, y + 2, 0xa8785c); P.put(x + d, y + 3, 0x5c3c3c); }
  }
  function arch(f, s, A, t, v, n) {
    const late = n >= 28, G = A.arch, sight = late ? s.track('sight', n > 29 || (n === 29 && v > 3.4) ? 1 : 0, 2.2) : 1;
    f.camera(0);
    if (!late || sight > 0.1) D.shine(f, 286, n >= 7 ? 112 : 92, { r: 10, halo: 120, veil: n >= 3 && n <= 5 ? 0.6 : late ? 1 - sight : 0 });
    f.layer(G.far, 0.2, { x: -60, y: 46 });
    D.drawSea(f, t, 158, [0xfff0c0, 0x90c4cc, 0x5c98b0, 0x3c7498], 0.2);
    const come = s.track('come', n === 1 ? (v < 0.3 ? 150 : 268) : 292, 6), bob = Math.round(Math.sin(t * 1.1));
    if (!late) {
      const bx = Math.round(come) - 42, by = 181 - A.boat.deck - 5 + bob, P = f.at(1);
      f.layer(A.boat.back, 1, { x: bx, y: by });
      if (n === 1) [['peter', 18], ['jesus', 52], ['john', 64]].forEach(([who, dx]) => D.person(P, bx + dx, by + A.boat.deck + 6, { who, dir: 1, look: who === 'jesus' ? 'ahead' : 'down' }));
      f.layer(A.boat.front, 1, { x: bx, y: by });
    }
    f.layer(G.shore, 1, { x: -60, y: 140 });
    D.place(f, A.shoreTree, 394, 200);
    const P = f.at(1);
    D.flock(P, t, 6, 92, 0x58708c);
    // on the shore outside: the healed man going home, the people who saw it, and the two who cannot keep quiet
    const path = (x) => Math.round(206 - 14 * Math.exp(-(((x - 460) / 130) ** 2)));
    const out = {};
    if (n === 7 && v > 3.2) out.goer = { person: 'palsied', x: 352, dir: 1, held: (Q, x, y) => pallet(Q, x, y - 10, true) };
    if (n === 31) { out.tellA = { person: 'blindA', x: v < 0.4 ? 236 : 160, dir: -1, hand: [6, -20] }; out.tellB = { person: 'blindB', x: v < 0.4 ? 262 : 330, dir: 1, hand: [6, -20] }; }
    D.drawCast(f, s, A.mem, out, { goer: 280, tellA: 236, tellB: 262 }, { feet: path, fade: 0.6, walk: () => ({ pace: 16, max: 6 }) });
    D.drawCrowd(f, s, A.mem, 'shore', 22, (i) => {
      if (!(n === 8 || (n === 31 && v > 2.4))) return null;
      const x = Math.round([176, 214, 306, 344][i % 4] + (h2(i, 3) - 0.5) * 28);
      return { x, y: path(x) + Math.round(h2(i, 4) * 5) - 1, ...D.idle(t, i, x < 260 ? 1 : -1), look: n === 8 ? 'up' : 'ahead', hand: i % 3 === 0 ? [6, -20] : null };
    }, { dur: 2, fade: 1.2 });
    // the house
    const shade = late ? lerp(0.5, 1, sight) : 1;
    f.layer(G.wall, 1, { x: -40, y: 0, tint: [shade, shade, lerp(shade, 1, 0.3)] });
    f.layer(G.floor, 1, { x: -40, y: FLOOR, tint: late ? [lerp(0.4, 1, sight), lerp(0.42, 1, sight), lerp(0.56, 1, sight)] : n >= 3 && n <= 5 ? [0.84, 0.88, 0.96] : null });
    f.light(258, 200, 150, (n >= 6 ? 0.55 : 0.35) * sight, 1);
    const cast = {}, two = { scale: 2 }, BED = 246;
    if (!late) {
      const setDown = n > 2 || v > 3.8;
      if (n >= 2) {
        cast.jesus = { ...two, x: 172, y: 238, dir: n === 4 ? -1 : 1, look: n === 2 || n === 5 ? 'down' : 'ahead', hand: n === 2 && v > 4.6 ? [8, -13] : n === 4 && v > 0.8 ? [6, -15] : n === 5 && v > 0.8 ? [9, -11] : n === 6 && v > 0.8 ? [8, -20] : null };
        const bx = n === 2 && v < 0.4 ? 420 : BED;
        const bearing = { hand: setDown ? null : [4, -11], look: setDown ? 'down' : 'ahead' };
        if (n <= 6) {
          cast.bearer = { ...two, ...bearing, x: bx - 38 + (setDown ? -4 : 0), y: 236, dir: setDown ? 1 : -1, z: 1 };
          cast.bearer2 = { ...two, ...bearing, x: bx + 46 + (setDown ? 8 : 0), y: 236, dir: -1, z: 2 };
        } else { cast.bearer = { ...two, x: 214, y: 236, dir: 1, look: 'ahead' }; cast.bearer2 = { ...two, x: 366, y: 236, dir: -1, look: 'ahead', hand: n === 8 ? [7, -20] : null }; }
        cast.scribeA = { ...two, x: 88, y: 246, dir: n === 3 ? -1 : 1, look: n === 4 && v > 1 ? 'down' : 'ahead', turban: WHITE, hand: n === 3 && v > 0.8 ? [6, -16] : null };
        cast.scribeB = { ...two, x: 56, y: 240, dir: 1, look: n >= 5 ? 'down' : 'ahead', turban: WHITE, hand: n === 3 && v > 2 ? [5, -14] : null };
      }
    } else {
      const seen = n > 29 || v > 3.4, warned = n === 30 && v > 2.4;
      if (n <= 30) {
        cast.jesus3 = { ...two, person: 'jesus', x: n === 28 ? 176 : 206, y: 240, dir: 1, hand: n === 28 && v > 1 ? [7, -14] : n === 29 && v > 1.2 ? [9, -21] : warned ? [4, -19] : null };
        cast.blindA = { ...two, x: 240, y: 242, dir: n === 30 && v < 2.4 ? 1 : -1, blink: !seen, look: n === 28 ? 'up' : 'ahead', hand: n === 28 && v > 2 ? [8, -13] : seen && !warned ? [6, -17] : null };
        cast.blindB = { ...two, x: 284, y: 238, dir: n === 30 && v < 2.4 ? 1 : -1, blink: !seen, look: n === 28 ? 'up' : 'ahead', hold: seen ? undefined : 'staff' };
      } else cast.jesus3 = { ...two, person: 'jesus', x: 206, y: 240, dir: 1 };
      f.light(226, 206, 84, 0.55 * (1 - sight * 0.4), 1);
    }
    const at = D.drawCast(f, s, A.mem, cast, { jesus: 172, bearer: 420, bearer2: 500, scribeA: 88, scribeB: 56, jesus3: 176, blindA: 330, blindB: 372 }, { fade: 0.9, walk: () => ({ pace: 44, max: 5 }) });
    if (!late && n >= 2 && at.bearer && n <= 6) {
      const down = s.track('down', n > 2 || v > 3.8 ? 1 : 0, 1), x = Math.round(lerp((at.bearer.x + at.bearer2.x) / 2 - 2, BED, down)), y = Math.round(lerp(214, 250, down));
      pallet(P, x, y);
      const up = n === 6 && v > 1.8, stands = n === 6 && v > 3.2;
      const Q = D.scaled(P, x - 4, y, 2);
      D.person(Q, x - 4, y, { who: 'palsied', dir: 1, pose: stands ? 'stand' : up ? 'sit' : 'lie', look: 'up', blink: !up && (n === 2 && v < 4.4), hand: stands ? [6, -16] : null });
    }
    if (n === 7) D.drawCast(f, s, A.mem, v < 3.4 ? { walker: { ...two, person: 'palsied', x: 300, y: Math.round(lerp(248, 222, clamp(v / 3, 0, 1))), dir: 1, smile: true, held: (Q, x, y) => pallet(Q, x, y - 12, true) } } : {}, { walker: 242 }, { fade: 0.7, walk: () => ({ pace: 20, max: 3.4 }) });
    A.sight = sight;
  }

  // ---------------------------------------------------------------- the road under the sycamores
  function paintRoad(k) {
    const far = k.layer(640, 220), mid = k.layer(640, 236), near = k.layer(640, 262), land = k.layer(640, 110);
    D.paintGrove(far, { trunks: 17, girth: 11, base: (x) => 180 + Math.sin(x / 34) * 3, bark: [0xe8dc94, 0xccc080, 0xa8a86c], leaf: [0xf0ec98, 0xd8dc7c, 0xb8c868, 0x9cb05c], canopy: 112, seed: 401 });
    D.paintGrove(mid, { trunks: 8, girth: 28, base: (x) => 190 + Math.sin(x / 40) * 4, bark: [0xd4b478, 0xac8c60, 0x847054, 0x605448], leaf: [0xc8d468, 0x9cb850, 0x749848, 0x547c40], canopy: 84, seed: 402 });
    D.paintGrove(near, { trunks: 6, girth: 54, base: (x) => 205 + Math.sin(x / 30) * 4, bark: [0xe0b080, 0xac7c5c, 0x7c584c, 0x543e40, 0x382c34], leaf: [0xa0bc50, 0x6c9444, 0x48743c, 0x305838, 0x20402e], canopy: 56, gap: [150, 500], seed: 404 });
    D.footGrass(near, (x) => 205 + Math.sin(x / 30) * 4, [0xc8d870, 0x70984a, 0x34602f], 410);
    D.footGrass(mid, (x) => 190 + Math.sin(x / 40) * 4, [0xd8e080, 0x9cb850, 0x68904a], 411);
    D.paintLand(land, {
      top: 160, line: (x) => 184 + Math.sin(x / 60) * 4, bottom: 270, seed: 405,
      cols: (x, y) => (vnoise(x / 30, y / 6, 406) > 0.6 ? [0xf0f0a0, 0xd4dc70, 0xb4c854, 0x8cac44] : [0xb0c468, 0x7ca04c, 0x54803e, 0x386438, 0x28502f]),
      marks: [['grass', 13, [0xd0dc78, 0x7ca04c, 0x34602f]]],
      over: (x, y, p) => { const c = D.trail(x, y, 227 + Math.sin(x / 70) * 5, 14 + p * 6, [0xf0d49c, 0xc89c6c], 407); return c && vnoise(x / 26, y / 5, 408) > 0.56 ? mixc(c, 0xfff0b8, 0.6) : c && vnoise(x / 26, y / 5, 408) < 0.4 ? mixc(c, 0x6c5058, 0.45) : c; },
    });
    const booth = k.layer(116, 92);                               // the receipt of custom: a counter under a cloth, tied between poles
    for (const x of [8, 104]) booth.rect(x, 12, 3, 80, 0x74503c), booth.rect(x, 12, 1, 80, 0xc89868);
    for (let x = 2; x < 114; x++) { const sag = Math.sin((x - 2) / 112 * Math.PI) * 7; for (let y = 0; y < 17 + (x % 14 < 7 ? 2 : 0); y++) booth.put(x, 6 + sag + y, pick(Math.floor(x / 14) % 2 ? [0xf08c60, 0xc85c4c, 0x8c3c44] : [0xfff0cc, 0xe0c49c, 0xac8878], y / 9 + (x % 14) / 22, x, y)); }
    for (let y = 58; y < 92; y++) for (let x = 14; x < 102; x++) booth.put(x, y, y < 61 ? 0xe8b880 : pick([0xb88058, 0x8c5c48, 0x644038, 0x442c30], 0.3 + (y - 60) / 16 + (x % 22 < 1 ? 1 : 0) + (vnoise(x / 3, y / 14, 409) - 0.5), x, y));
    return { far, mid, near, land, booth };
  }
  function road(f, s, A, t, v, n) {
    const R = A.road, dusk = n >= 27, warm = n >= 19 && n <= 22;
    f.camera(s.track('roadCam', n === 9 ? (v > 4.4 ? 30 : 12) : warm ? 40 : 18, 4));
    const tint = n === 9 ? null : warm ? [1.12, 0.84, 0.7] : [0.94, 0.76, 0.84];
    f.layer(R.far, 0.3, { x: -60, y: 4, tint });
    f.layer(R.mid, 0.6, { x: -60, y: 0, tint });
    f.layer(R.land, 1, { x: -60, y: 160, tint });
    const sway = Math.round(Math.sin(t * 0.6));
    const P = f.at(1);
    if (n === 9) D.place(f, R.booth, 330, 224);
    const two = { scale: 2 }, cast = {}, Y = 238;
    if (n === 9) {
      const up = v > 3.4;
      cast.rjesus = { ...two, person: 'jesus', x: v < 0.3 ? 100 : up && v > 5 ? 172 : 226, y: Y, dir: up && v > 5 ? -1 : 1, hand: v > 2 && v < 5 ? [8, -15] : null };
      cast.rpeter = { ...two, person: 'peter', x: v < 0.3 ? 40 : 150, y: Y + 4, dir: 1 };
      cast.matthew = { ...two, x: up && v > 4 ? 256 : 326, y: up ? Y - 2 : 222, dir: -1, pose: up ? 'stand' : 'sit', look: v < 2.4 ? 'down' : 'ahead', fade: 0.4 };
      if (up) cast.matthew.y = Y;
      if (!up) { D.drawCast(f, s, A.mem, { sitter: { ...two, person: 'matthew', x: 332, y: 222, dir: -1, look: v < 2.2 ? 'down' : 'ahead', hand: v < 2.2 ? [5, -14] : null } }, { sitter: 332 }, { fade: 0.4 }); delete cast.matthew; }
      const Q = f.at(1);
      D.scaled(Q, 330, 224, 1);
      for (let y = 190; y < 224; y++) for (let x = 14; x < 102; x++) { const q = (y - 190 + 58) * R.booth.w + x; if (R.booth.mask[q]) Q.put(x + 272, y, [R.booth.alb[q * 3], R.booth.alb[q * 3 + 1], R.booth.alb[q * 3 + 2]]); }
      for (let i = 0; i < 9; i++) Q.rect(296 + i * 5 + (i % 3), 188 - (i % 4), 4, 2 + (i % 4), i % 2 ? 0xf8d870 : 0xd09c40); // the coins he leaves
    }
    if (n >= 19 && n <= 22) {
      const turned = n === 22 && v > 0.8, J = n === 19 ? 250 : 268;
      cast.ruler2 = { ...two, person: 'ruler', x: n === 19 ? 330 : 372, y: Y - 4, dir: n === 22 ? -1 : 1, hand: n === 19 ? [8, -15] : null };
      cast.wjesus = { ...two, person: 'jesus', x: n === 19 && v < 0.3 ? 170 : J, y: Y, dir: turned ? -1 : 1, look: turned ? 'down' : 'ahead', hand: n === 22 && v > 2 ? [8, -13] : null };
      cast.wpeter = { ...two, person: 'peter', x: n === 19 ? 178 : 318, y: Y - 8, dir: n === 22 ? -1 : 1 };
      cast.wjohn = { ...two, person: 'john', x: n === 19 ? 142 : 156, y: Y - 10, dir: 1 };
      if (n >= 20) cast.hemwoman = { ...two, x: n === 20 && v < 1 ? 180 : 238, y: Y + 6, dir: 1, pose: n === 22 && v > 4 ? 'stand' : n === 20 && v < 3 ? 'stand' : 'kneel', look: n === 22 ? 'up' : 'down', hand: n === 22 ? null : n === 20 && v < 3.4 ? null : [10, -6], z: 9e9, smile: n === 22 && v > 4 };
      const touch = s.track('touch', (n === 20 && v > 3.6) || n > 20 ? 1 : 0, 1.4);
      if (touch > 0.01) { f.light(258, 222, 46 + 40 * (n >= 21 ? 1 : 0), touch * (n === 22 ? 1.1 : 0.8), 1); }
      A.touch = touch;
    } else A.touch = 0;
    D.drawCrowd(f, s, A.mem, 'folk', 20, (i) => {
      if (!(warm || n === 33 || n === 34)) return null;
      const side = i % 2, x = warm ? (side ? 216 + h2(i, 11) * 90 : 60 + h2(i, 11) * 70) : (side ? 330 + h2(i, 11) * 50 : 34 + h2(i, 11) * 80);
      return { x: Math.round(x), y: Math.round((side ? 197 : 204) + h2(i, 12) * (side ? 5 : 16)), ...D.idle(t, i, side ? -1 : 1), hand: n === 33 && v > 3 && i % 3 === 0 ? [6, -20] : null };
    }, { dur: 3 });
    if (n === 27) {
      cast.djesus = { ...two, person: 'jesus', x: v < 0.3 ? 262 : 352, y: Y, dir: 1 };
      cast.dblindA = { ...two, person: 'blindA', x: v < 0.3 ? 90 : 208, y: Y + 4, dir: 1, blink: true, look: 'up', hand: [8, -17] };
      cast.dblindB = { ...two, person: 'blindB', x: v < 0.3 ? 50 : 168, y: Y - 2, dir: 1, blink: true, look: 'up', hold: 'staff' };
      f.light(352, 210, 100, 0.8, 1); f.light(190, 214, 70, 0.4, 1);
    }
    if (n >= 32) {
      const free = n > 33 || (n === 33 && v > 1.6);
      cast.ejesus = { ...two, person: 'jesus', x: 216, y: Y, dir: n === 34 ? -1 : 1, look: 'ahead', hand: n === 33 && v < 2.4 ? [9, -19] : null };
      cast.dumbman = { ...two, x: n === 32 && v < 0.3 ? 430 : 272, y: Y + 2, dir: -1, look: free ? 'up' : 'down', hand: free ? [7, -18] : [3, -19], smile: free };
      if (n === 32) cast.guide = { ...two, person: 'bearer', x: v < 0.3 ? 460 : 308, y: Y - 4, dir: -1, hand: [7, -14] };
      else cast.guide = { ...two, person: 'bearer', x: 322, y: Y - 4, dir: -1, look: 'ahead' };
      if (n === 34) { cast.eA = { ...two, person: 'scribeA', x: 120, y: Y + 4, dir: v > 3 ? -1 : 1, turban: WHITE, hand: v > 0.8 ? [8, -17] : null }; cast.eB = { ...two, person: 'scribeB', x: 88, y: Y, dir: 1, turban: WHITE, look: 'down' }; }
      const go = s.track('gone', free ? 1 : 0, 2.6);
      A.shade = n === 32 ? 1 : 1 - go;
      f.light(244, 206, 100, 0.4 + go * 0.5, 1);
    } else A.shade = 0;
    D.drawCast(f, s, A.mem, cast, { rjesus: 100, rpeter: 40, matthew: 326, ruler2: 260, wjesus: 170, wpeter: 120, wjohn: 100, hemwoman: 180, djesus: 262, dblindA: 90, dblindB: 50, ejesus: 216, dumbman: 430, guide: 460, eA: 120, eB: 88 },
      { fade: 0.8, walk: (key) => ({ pace: key === 'hemwoman' ? 30 : 34, max: 6 }), wind: 0.4 });
    f.layer(R.near, 1.15, { x: -80 + sway, y: 0, tint });
  }

  // ---------------------------------------------------------------- the table under the vine
  function paintVine(k) {
    const roof = k.layer(580, 130), wall = k.layer(560, 70), floor = k.layer(560, 80), hills = k.layer(560, 90), table = k.layer(252, 34);
    const LEAF = [0xf0d470, 0xb8b84c, 0x7c943c, 0x4c6c38, 0x2c4830, 0x1c3028];
    for (let x = 0; x < 580; x++) for (let j = 0; j < 7; j++) roof.put(x, 66 + Math.sin(x / 90) * 3 + j, pick([0xb07c54, 0x74503f, 0x4c3438, 0x302430], j / 2.2, x, j));
    const leaves = []; for (let i = 0; i < 900; i++) { const x = h2(i, 421) * 580, drop = Math.pow(h2(i, 422), 1.4); leaves.push([x, -6 + drop * (86 + 26 * Math.sin(x / 47) + 12 * Math.sin(x / 19)), 5 + h2(i, 423) * 5, i]); }
    leaves.sort((a, b) => a[1] - b[1]);
    for (const [x, y, r, i] of leaves) {
      const low = clamp(y / 104, 0, 1), base = 4.4 - low * 3 + (h2(i, 424) - 0.5) * 1.6;
      for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) {        // five-lobed, hanging point down
        const th = Math.atan2(b, a), rr = Math.hypot(a, b);
        if (rr > r * (0.66 + 0.34 * Math.abs(Math.cos(th * 2.5 - 0.785)))) continue;
        roof.put(x + a, y + b, pick(LEAF, base + (b - a) / r * 0.6 + (Math.abs(a) < 0.6 || Math.abs(Math.abs(a) - Math.abs(b)) < 0.6 ? -0.7 : 0), x + a, y + b));
      }
    }
    for (const [x, y, z] of [[96, 74, 1], [168, 92, 1.2], [286, 88, 1.1], [352, 76, 1], [444, 94, 1.3], [508, 78, 1]]) for (let i = 0; i < 26; i++) {
      const v = Math.floor(i / 5) / 5, gx = x + ((i % 5) - 2) * 4 * z * (1 - v * 0.75), gy = y + v * 24 * z;
      roof.ellipse(gx, gy, 2.4 * z, 2.4 * z, (px, py) => (px < gx - 0.5 && py < gy - 0.5 ? 0xe89cb0 : px > gx + 1 ? 0x4c2444 : 0x8c3c64));
    }
    D.paintRange(hills, { ridge: D.ridge(425, 40, 26, 120, 0.3), cols: [0xc08c94, 0x90688c, 0x685078, 0x4c3c68], grain: 30, foot: 0xd8948c, seed: 425 });
    for (let y = 0; y < 70; y++) for (let x = 0; x < 560; x++) { const c = Math.floor(y / 9), xx = x + (c % 2) * 13; let tone = 1.3 + (h2(Math.floor(xx / 26), c + 426) - 0.5) * 1.3 + Math.abs(x - 270) / 260 + (y % 9 === 0 || xx % 26 === 0 ? 1.1 : 0); if (y < 3) tone = 0; wall.put(x, y, pick([0xf8c48c, 0xc88c70, 0x986460, 0x684858, 0x44344c], tone, x, y)); }
    for (let y = 0; y < 80; y++) for (let x = 0; x < 560; x++) { const p = y / 80, d = Math.hypot((x - 280) / 250, (p - 0.3) / 0.9), row = Math.floor(Math.sqrt(p) * 6), xx = x + row * 19; let tone = 0.6 + d * 2.6 + (h2(Math.floor(xx / 38), row + 427) - 0.5) * 0.8 + (xx % 38 < 1 || Math.sqrt(p) * 6 - row < 0.07 ? 0.9 : 0); floor.put(x, y, pick([0xf0b880, 0xc48864, 0x946054, 0x684450, 0x443044], tone, x, y)); }
    for (let y = 0; y < 34; y++) for (let x = 0; x < 252; x++) {
      const hang = 15 + Math.sin(x / 9) * 1.6;
      if (y < 6) table.put(x, y, pick([0xfff4d4, 0xf0d8b0, 0xd0a88c], y / 4 + (vnoise(x / 9, y, 428) - 0.5), x, y));
      else if (y < hang) table.put(x, y, x % 63 > 57 ? 0xb85c58 : pick([0xf4dcb4, 0xd0a88c, 0x9c7470], (y - 6) / 7 + Math.sin(x / 4.5) * 0.6, x, y));
      else if (x % 82 < 8 && x > 6) table.put(x, y, x % 82 < 2 ? 0xb07c54 : 0x5c3c38);
    }
    return { roof, wall, floor, hills, table };
  }
  // A goatskin of wine hung by its neck. swell 0..1; burst 0..1 tears it.
  function wineskin(P, x, y, old, swell, burst) {
    const C = old ? [0xc09878, 0x8c6858, 0x5c4444, 0x3c2e34] : [0xe8a468, 0xb87048, 0x804840, 0x502e34];
    P.line(x, y - 16, x, y, 0x3c2c30);
    for (let j = 0; j < 30; j++) { const u = j / 30, half = (3 + Math.sin(Math.pow(u, 0.7) * Math.PI) * (8 + swell * 5)) * (1 - burst * 0.5); for (let d = -half; d <= half; d++) if (!(burst > 0 && j > 12 && Math.abs(d - Math.sin(j)) < burst * 3)) P.put(x + d, y + j, C[clamp(Math.floor((d / half + 1) * 1.5 + u * 0.8 + bayer(Math.round(x + d), y + j) * 0.6 + (old && (j * 7 + Math.round(d) * 3) % 11 === 0 ? 1 : 0)), 0, 3)]); }
    P.rect(x - 3, y - 1, 7, 2, C[3]);
  }
  function vine(f, s, A, t, v, n) {
    const V = A.vine, two = { scale: 2 };
    f.camera(0);
    D.shine(f, 384, 150, { r: 9, halo: 100, veil: n >= 16 ? 0.7 : 0.1, cols: [0xffe0a0, 0xf8a868] });
    f.layer(V.hills, 1, { x: -40, y: 118 });
    const P = f.at(1), back = {};
    const flick = 0.92 + 0.08 * Math.sin(t * 7) * Math.sin(t * 3.1), mourn = s.track('mourn', n === 15 && v > 4 ? 1 : 0, 1.6);
    if (n >= 11 && n <= 13) for (const [key, x] of [['scribeA', 64], ['scribeB', 96]]) back[`v${key}`] = { ...two, person: key, x: n === 13 && v > 3 ? x - 60 : x, y: 206, dir: n === 13 && v > 3 ? -1 : 1, turban: WHITE, hand: n === 11 && key === 'scribeB' && v > 1 ? [8, -20] : null };
    D.drawCast(f, s, A.mem, back, { vscribeA: 10, vscribeB: 40 }, { fade: 0.8 });
    f.layer(V.wall, 1, { x: -40, y: 180 });
    f.layer(V.floor, 1, { x: -40, y: 214 });
    for (const x of [28, 442]) { P.rect(x, 60, 9, 170, 0x74503f); P.rect(x, 60, 3, 170, 0xc8905c); P.rect(x + 7, 60, 2, 170, 0x402c34); P.shadow(x + 4, 230, 6, 60); }
    // round the table: Jesus in the midst, the twelve's first few, and the publicans who keep arriving
    const J = 238, cast = { vjesus: { ...two, person: 'jesus', x: J, y: 232, pose: 'sit', dir: n === 11 || n === 12 || n === 13 ? -1 : 1, look: n === 15 && v > 4 ? 'down' : 'ahead', z: 5,
      hand: n === 12 && v > 0.8 ? [6, -14] : n === 13 && v > 0.8 ? [7, -16] : n === 15 ? [6, -13] : n >= 16 && v < 3 ? [7, -13] : null } };
    [['matthew', 194, 1], ['peter', 280, -1], ['john', 158, 1], ['andrew', 316, -1]].forEach(([p, x, dir], i) => { cast[`v${p}`] = { ...two, person: p, x, y: 230, pose: 'sit', dir, z: i, ...(n !== 15 || v < 4 ? { hand: Math.sin(t * 0.8 + i * 2) > 0.5 ? [5, -13] : null } : { look: 'down' }) }; });
    const guests = [['tubalcain', 124, 1], ['lamech', 352, -1], ['zillah', 88, 1], ['milcah', 386, -1]];
    guests.forEach(([p, x, dir], i) => { cast[`g${i}`] = { ...two, person: p, x: n === 10 && v < 0.4 + i * 0.7 ? (dir > 0 ? 10 : 470) : x, y: 234, dir, pose: 'sit', z: -1, smile: true, look: n === 15 && v > 4 ? 'down' : 'ahead' }; });
    if (n === 18) { cast.vruler = { ...two, person: 'ruler', x: v < 0.3 ? 470 : 404, y: 258, dir: -1, pose: 'kneel', look: v < 3 ? 'down' : 'up', hand: v > 3 ? [8, -14] : null, z: 99 }; delete cast.g3; }
    const front = {};
    for (const key of ['vruler']) if (cast[key]) { front[key] = cast[key]; delete cast[key]; }
    if (n === 14) { front.jdA = { ...two, person: 'baptist', cloth: [0xb89878, 0x8c6c58, 0x5c4844], x: v < 0.3 ? 480 : 400, y: 260, dir: -1, hand: v > 2.6 ? [7, -16] : null }; front.jdB = { ...two, person: 'son', x: v < 0.3 ? 500 : 432, y: 256, dir: -1, look: 'down' }; }
    if (n === 16) front.patch = { ...two, person: 'jabal', x: 404, y: 260, dir: -1, look: 'down', held: (Q, x, y) => { const tear = clamp((v - 2.4) / 1.6, 0, 1), P2 = Q; for (let j = 0; j < 34; j++) for (let i = -13; i <= 13; i++) { const gap = Math.abs(i - 2) < 6 && j > 8 && j < 20, rent = Math.abs(i - 9 + Math.sin(j * 1.3) * 1.5) < tear * 3.2 && j > 5; if (rent) continue; P2.put(x - 12 + i, y - 4 + j, gap ? (i + j) % 5 === 0 ? 0xf8f0d8 : 0xf0d060 : pick([0x9c8c94, 0x746878, 0x504858], 0.6 + Math.sin(i / 2.4) * 0.7 + j / 30, x + i, y + j)); } } };
    D.drawCast(f, s, A.mem, cast, { vjesus: J, vmatthew: 194, vpeter: 280, vjohn: 158, vandrew: 316, g0: 10, g1: 470, g2: 0, g3: 480 }, { fade: 0.8, walk: () => ({ pace: 60, max: 3 }) });
    f.layer(V.table, 1, { x: 112, y: 218 });
    for (const [x, w] of [[140, 7], [184, 9], [262, 8], [304, 9], [340, 6]]) { P.ellipse(x, 219, w, 2.4, 0x9c5848); P.ellipse(x, 218, w - 2, 1.4, x % 3 ? 0xe8b068 : 0xc87048); }
    for (const x of [164, 236, 322]) { P.rect(x - 3, 214, 7, 3, 0xa86048); P.rect(x - 1, 212, 3, 2, 0x744038); D.fire(P, t + x, x, 212, 2, 6 - mourn * 3, 1); f.light(x, 200, 120, 0.8 * flick * (1 - mourn * 0.72), 1); }
    if (n === 17) {
      const pour = clamp((v - 0.5) / 2.4, 0, 1), burst = s.track('burst', v > 3 ? 1 : 0, 0.35);
      wineskin(P.as('old bottle'), 72, 128, true, pour, burst); wineskin(P.as('new bottle'), 408, 128, false, pour, 0);
      if (burst > 0) { D.particles(t, 0.03, 1, (i, age) => P.put(72 + (h2(i, 7) - 0.5) * 16 * (0.4 + age), 144 + age * age * 90, i % 3 ? 0xa82c50 : 0xf07088)); P.ellipse(72, 236, 26 * burst, 4 * burst, 0x8c2448); }
      f.light(72, 146, 60, 0.7, 1); f.light(408, 146, 60, 0.7, 1);
    }
    D.drawCast(f, s, A.mem, front, { jdA: 480, jdB: 500, patch: 404, vruler: 470 }, { fade: 0.8, walk: () => ({ pace: 44, max: 3 }) });
    if (n >= 14) f.light(404, 226, 76, 0.45, 1);
    f.layer(V.roof, 1.05, { x: -50 + Math.round(Math.sin(t * 0.5) * 1.2), y: -10 });
  }

  // ---------------------------------------------------------------- the girl's room
  const WIN = [128, 352, 58, 178];
  const VILLAGES = [[150, 146, 0], [204, 158, 1.2], [262, 140, 2], [318, 152, 3], [176, 168, 3.6], [240, 170, 4.4], [300, 168, 5], [336, 138, 5.6]];
  function paintChamber(k) {
    const room = k.layer(480, 270), view = k.layer(520, 140), near = k.layer(520, 80), bed = k.layer(136, 44);
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const [x0, x1, y0, y1] = WIN;
      if (x > x0 && x < x1 && y > y0 && y < y1) continue;
      const out = Math.max(x0 - x, x - x1, y0 - y, y - y1);
      if (y < 206) {
        let tone = 1.5 + clamp(out / 120, 0, 1) * 2.6 + (vnoise(x / 40, y / 30, 441) - 0.5) * 0.5 + (vnoise(x / 3, y / 3, 446) - 0.5) * 0.3;
        if (out < 9) tone = out < 2 ? 0 : y > y1 ? 0.9 : 1.2 + (out > 7 ? 1.4 : 0);
        if (y > 24 && y < 33) tone = 3.2 + (y - 24) / 9 + (vnoise(x / 30, y, 442) - 0.5);
        room.put(x, y, pick([0xe0e4f0, 0xa0b0d0, 0x7484b0, 0x4c5c8c, 0x343f6c, 0x222a4c], tone, x, y));
      } else {
        const p = (y - 206) / 64, l = x0 - p * 60, r = x1 - p * 20, lit = clamp(Math.min(x - l, r - x) / 20 + 0.5, 0, 1), board = Math.floor((x - 240) / (1 + p * 0.6) / 24);
        const tone = 3.9 - lit * 2.4 + p * 0.8 + (h2(board, 443) - 0.5) + (Math.abs(D.mod((x - 240) / (1 + p * 0.6), 24)) < 1 ? 0.9 : 0);
        room.put(x, y, pick([0xe4e0ec, 0xa8a8c8, 0x787ca4, 0x505880, 0x363c60, 0x242a48], tone, x, y));
      }
    }
    D.paintRange(view, { ridge: D.ridge(444, 46, 36, 90, 0.5), cols: [0xa8bcd8, 0x7894bc, 0x54709c, 0x3c547c], foot: 0x8ca4c0, grain: 24, seed: 444 });
    D.paintRange(near, { ridge: (x) => 26 + Math.sin(x / 48) * 9 + Math.sin(x / 19) * 3, cols: [0x5c7c98, 0x446480, 0x304c68, 0x223850], grain: 40, seed: 445 });
    for (let x = 0; x < 136; x++) for (let y = 0; y < 44; y++) {
      if (x < 6 || x > 129) { if (y > (x < 6 ? 0 : 12)) bed.put(x, y, x % 130 < 2 ? 0xb48c78 : 0x583c48); } else if (y > 17 && y < 24) bed.put(x, y, pick([0xb48c78, 0x7c5858, 0x4c3444], (y - 18) / 2.4, x, y));
      else if (y >= 12 && y <= 34 + Math.sin(x / 8) * 2 && y < 40) bed.put(x, y, y < 14 ? 0xf8f4ec : pick([0xf0e8e4, 0xc4bcd0, 0x8c88b0, 0x605c8c], (y - 13) / 9 + Math.sin(x / 7 + y / 9) * 0.7, x, y));
    }
    return { room, view, near, bed };
  }
  function chamber(f, s, A, t, v, n) {
    const C = A.chamber, two = { scale: 2 }, P = f.at(1), woke = s.track('woke', n > 25 || (n === 25 && v > 4) ? 1 : 0, 2.4);
    f.camera(0);
    if (n <= 24) { D.moon(f, 296, 88, 1, 12); D.drawStars(f, t, A.stars, 0.8); } else if (n === 25) D.shine(f, 296, 140, { r: 10, halo: 110, cols: [0xfff0c0, 0xfcc080] }); else D.drawStars(f, t, A.stars, 0.5);
    f.layer(C.view, 0.3, { x: -20, y: 82 });
    f.layer(C.near, 0.5, { x: -20, y: 130 });
    const tell = n === 26 ? v : -1;
    VILLAGES.forEach(([x, y, at], i) => { const u = clamp((tell - at * 0.62) / 0.8, 0, 1); if (u <= 0) return; for (let j = 0; j < 9; j++) { const hx = x + (h2(i, j) - 0.5) * 24, hy = y + h2(j, i) * 5; P.glow(hx, hy, [1, 0.82, 0.44], u * 1.3); P.glow(hx + 1, hy, [1, 0.7, 0.3], u); } f.light(x, y, 26, u * 0.7, 1); });
    f.layer(C.room, 1, { tint: [1 + woke * 0.36, 1 + woke * 0.08, 1 - woke * 0.2] });
    // the curtain, breathing
    for (const [x0, side] of [[WIN[0] - 4, 1], [WIN[1] + 4, -1]]) for (let y = 48; y < 200; y++) { const w = 20 + Math.sin(y / 34 + t * 0.8 + side) * 5 * ((y - 48) / 150) + (y - 48) * 0.05; for (let d = 0; d < w; d++) P.put(x0 + side * d, y, pick([0xf8f0ec, 0xc8c4dc, 0x9494bc, 0x6c6c9c], 1.2 + Math.sin(d / 2.4 + y / 60) * 1.2 + (side > 0 ? 0.3 : 0), x0 + d, y)); }
    P.rect(108, 46, 264, 3, 0x583c48);
    const cast = {}, BX = 256, out = n >= 25 || (n === 24 && v > 7);
    const risen = n > 25 || (n === 25 && v > 4.6), sits = n === 25 && v > 3;
    if (!risen) { f.layer(C.bed, 1, { x: BX - 68, y: 200 }); D.person(D.scaled(P, BX - 4, 214, 2), BX - 4, 214, { who: 'maid', pose: sits ? 'sit' : 'lie', dir: 1, blink: !sits, look: 'ahead' }); if (!sits) for (let x = BX - 18; x < BX + 56; x++) for (let y = 206; y < 217; y++) P.put(x, y, pick([0xf8f0ec, 0xc8c0d4, 0x9490b8], (y - 206) / 5 + Math.sin(x / 6) * 0.6, x, y)); } else {
      f.layer(C.bed, 1, { x: BX - 68, y: 200 }); cast.maid = { ...two, x: n === 25 ? 218 : 214, y: 246, dir: n === 26 ? 1 : -1, smile: true, hand: n === 25 ? [8, -13] : null, fade: 0.3 };
    }
    cast.cjesus = { ...two, person: 'jesus', x: n === 23 ? (v < 0.3 ? 480 : 372) : n === 24 ? 366 : n === 25 && !risen ? (v < 0.3 ? 366 : 190) : 178, y: 250, dir: n <= 24 ? -1 : 1, look: n === 25 && !risen ? 'down' : 'ahead', hand: n === 24 && v > 0.8 ? [8, -18] : n === 25 && v > 2 ? [9, -13] : null };
    cast.cruler = { ...two, person: 'ruler', x: n <= 24 ? 410 : n === 25 ? 330 : 256, y: 246, dir: -1, hand: n === 26 ? [8, -14] : null, look: n <= 24 ? 'down' : 'ahead' };
    if (n >= 25) cast.cmother = { ...two, person: 'wife', x: n === 25 ? 360 : 286, y: 244, dir: -1, hand: risen ? [5, -17] : null };
    if (!out) {
      const pipe = (Q, x, y, d) => { for (let i = 0; i < 17; i++) { Q.put(x + d * i * 0.7, y + i * 0.7, 0xf0c480); Q.put(x + d * i * 0.7, y + i * 0.7 + 1, 0x8c5844); } };
      [['jubal', 44, 1, 252], ['nahor', 78, 1, 244]].forEach(([p, x, d, y], i) => { cast[`m${i}`] = { ...two, person: p, x, y, dir: d, hand: [5, -19 + (n === 23 && Math.sin(t * 5 + i) > 0 ? 1 : 0)], held: pipe, look: 'ahead' }; });
      [['adah', 116, 236], ['jochebed', 142, 250], ['hagar', 24, 240]].forEach(([p, x, y], i) => { const w = n === 23; cast[`w${i}`] = { ...two, person: p, x, y, dir: 1, look: w && Math.sin(t * 1.6 + i * 2) > 0 ? 'up' : 'down', hand: n === 24 && v > 3 ? [8, -18] : w ? [3, -20 + Math.round(Math.sin(t * 3 + i))] : null, smile: n === 24 && v > 3 }; });
      f.light(70, 206, 90, 0.75, 1);
    }
    f.light(cast.cjesus.x, 214, 70, 0.4 + woke * 0.3, 1); f.light(230, 206, 90, 0.25 + woke * 0.5, 1);
    D.drawCast(f, s, A.mem, cast, { cjesus: 480, cruler: 480, cmother: 420, maid: 218, m0: 44, m1: 78, w0: 116, w1: 142, w2: 24 }, { fade: 0.7, walk: () => ({ pace: 70, max: 3 }), wind: 0.4 });
  }

  // ---------------------------------------------------------------- the harvest
  const CREST = (x) => 214 - 26 * Math.exp(-(((x - 96) / 90) ** 2)) + 10 * clamp((x - 200) / 200, 0, 1);
  function paintHarvest(k) {
    const far = k.layer(640, 100), hill = k.layer(640, 100), field = k.layer(640, 150), crest = k.layer(640, 120);
    D.paintRange(far, { ridge: D.ridge(461, 52, 40, 96, 0.5), cols: [0xd0c8d8, 0xa8a8c8, 0x8488b0, 0x686c98], foot: 0xf0d8b0, grain: 24, seed: 461 });
    D.paintRange(hill, { ridge: (x) => 40 - 26 * Math.exp(-(((x - 440) / 100) ** 2)) - 12 * Math.exp(-(((x - 120) / 90) ** 2)) + Math.sin(x / 23) * 1.5, cols: [0xd8d080, 0xb0b05c, 0x849048, 0x607440], foot: 0xe8c870, grain: 40, seed: 462 });
    const strip = (x, y) => Math.floor((x + (y - 150) * 2.4) / (60 + (y - 140) * 1.3));
    D.paintLand(field, { top: 120, line: (x) => 138 + Math.sin(x / 90) * 5, bottom: 250, seed: 463, cols: (x, y) => (h2(strip(x, y), 464) > 0.7 ? [0xf8e088, 0xe8b850, 0xc48c38, 0x98682c] : [0xf0cc6c, 0xdca444, 0xb47c34, 0x8c5c2c]),
      marks: [['grass', 40, [0xffe898, 0xd8a048, 0x94642c]]], over: (x, y) => (Math.abs(((x + (y - 150) * 2.4) % (60 + (y - 140) * 1.3))) < 1.2 && y > 146 ? 0x84803c : D.trail(x, y, 176 + Math.sin(x / 60) * 12, 2.5, [0xfff0c8, 0xe0b880], 465)) });
    D.paintLand(crest, { top: 160, line: CREST, bottom: 280, seed: 466, cols: [0xd0c868, 0x98a048, 0x68803c, 0x446034, 0x304a2e], marks: [['grass', 16, [0xe8dc80, 0x8c9c44, 0x3c5830]]] });
    const crown = (x) => 40 - 26 * Math.exp(-(((x - 440) / 100) ** 2)) - 12 * Math.exp(-(((x - 120) / 90) ** 2)) + Math.sin(x / 23) * 1.5;
    const LIME = [0xfff4d4, 0xf0d4a4, 0xc09c84, 0x8c6c74];
    const up = k.layer(640, 130), Z = { put: (x, y, c) => up.put(x, y + 30, c), glow: (x, y, c, g) => up.glow(x, y + 30, c, g) };
    D.paintVillage(Z, { x0: 384, x1: 496, base: (x) => crown(x) + 4, cols: LIME, seed: 467, rows: 4 });
    D.paintVillage(Z, { x0: 92, x1: 150, base: (x) => crown(x) + 4, cols: LIME, seed: 468, rows: 2 });
    for (const [x, z] of [[376, 0.5], [502, 0.42], [510, 0.3], [160, 0.4]]) { const C = D.paintPlant(k, 'cypress', x, z); D.stamp(up, C, Math.round(x - C.w / 2), Math.round(crown(x) + 34 - C.h)); }
    const rows = [[260, 30, 1.0, 46, 471], [150, 44, 1.7, 74, 472], [70, 62, 2.4, 100, 473]].map(([c, tall, z, h, seed]) => { const L = k.layer(620, h); D.paintBarley(L, c, tall, z, [0xffe48c, 0xe0ac48, 0xac7430, 0x6c4428], seed); return L; });
    return { far, hill, field, crest, up, rows };
  }
  function harvest(f, s, A, t, v, n) {
    const H = A.harvest;
    f.camera(s.track('hcam', n <= 35 ? 0 : 24, 6));
    const [sx, sy] = s.track('hsun', n === 35 ? [330, 60] : n === 36 ? [340, 92] : [326, 118], 3);
    D.shine(f, sx, sy, { r: 11, halo: 150 });
    D.drift(f, t, A.cloud, 0.08, 1.4, { x: -80, y: 52, reveal: 0.9 });
    f.layer(H.far, 0.25, { x: -60, y: 78 });
    f.layer(H.hill, 0.5, { x: -60, y: 104 });
    f.layer(H.up, 0.5, { x: -60, y: 74 });
    f.layer(H.field, 0.8, { x: -60, y: 120 });
    const P = f.at(0.8);
    // wind running over the ripe corn, far off
    for (let i = 0; i < 260; i++) { const x = h2(i, 481) * 560 - 20, y = 148 + h2(i, 482) * 60, g = Math.sin(t * 1.3 - x / 38 + y / 9); if (g > 0.3) { P.put(x, y, 0xfff0ac); P.put(x + 1, y, 0xf8d470); if (g > 0.75) P.put(x + 2, y - 1, 0xfff0ac); } }
    const trail = (x) => 177 + Math.sin((x + 60) / 60) * 12;
    if (n === 35) { const x = lerp(170, 420, clamp(v / 14, 0, 1)); D.person(P, Math.round(x), Math.round(trail(x)), { who: 'jesus', dir: 1, pose: 'walk', frame: t * 4 }); [['peter', 14], ['john', 26], ['matthew', 36]].forEach(([who, d], i) => D.person(P, Math.round(x - d), Math.round(trail(x - d)), { who, dir: 1, pose: 'walk', frame: t * 4 + i })); f.light(x, trail(x) - 10, 60, 0.5, 0.8); }
    D.drawCrowd(f, s, A.mem, 'lost', 34, (i) => {
      if (n === 35) return i % 3 ? null : { x: Math.round((i % 2 ? 400 : 150) + (h2(i, 21) - 0.5) * 80), y: Math.round(162 + h2(i, 22) * 16), ...D.idle(t, i, 1) };
      if (n !== 36) return i < 7 && n === 38 && v > 1 + i * 0.5 ? { x: 214 + i * 38, y: 176 + (i % 3) * 8, pose: 'work', dir: i % 2 ? 1 : -1 } : i < 2 && n >= 37 ? { x: 300 + i * 66, y: 184 - i * 6, pose: 'work', dir: 1 } : null;
      return { x: Math.round(190 + h2(i, 23) * 290 + Math.sin(t * 0.12 + i * 2) * 5), y: Math.round(158 + h2(i, 24) * 44), dir: h2(i, 25) > 0.5 ? 1 : -1, pose: i % 4 === 0 ? 'sit' : i % 7 === 0 ? 'lie' : 'stand', look: 'down' };
    }, { dur: 4, fade: 2 });
    if (n === 36) for (let i = 0; i < 12; i++) D.creature(f.at(1, { reveal: s.p('9:36', 2) }), 'sheep', 200 + h2(i, 26) * 270 + Math.round(Math.sin(t * 0.2 + i) * 3), 164 + h2(i, 27) * 40, { dir: i % 2 ? 1 : -1, pose: 'graze' });
    // the near hilltop, and the corn standing over us
    f.layer(H.crest, 1, { x: -60, y: 160 });
    D.place(f, A.oak, 36, CREST(96) + 8);
    const two = { scale: 2 }, cast = {};
    if (n >= 36) {
      cast.hjesus = { ...two, person: 'jesus', x: 132, y: 204, dir: 1, look: n === 38 ? 'up' : 'ahead', hand: n === 36 && v > 1.5 ? [3, -16] : n === 37 && v > 0.8 ? [9, -17] : null };
      cast.hpeter = { ...two, person: 'peter', x: 96, y: 208, dir: 1, look: n === 38 && v > 2 ? 'down' : 'ahead' };
      cast.hmatthew = { ...two, person: 'matthew', x: 68, y: 214, dir: 1, look: n === 38 && v > 2 ? 'down' : 'ahead' };
      f.light(132, 176, 76, 0.4, 1);
    }
    D.drawCast(f, s, A.mem, cast, { hjesus: 60, hpeter: 40, hmatthew: 20 }, { fade: 1, walk: () => ({ pace: 30, max: 4 }) });
    const near = s.track('corn', n >= 37 ? 1 : 0.25, 3.4);
    [[262, 1], [276, 1.6], [300, 2.4]].forEach(([y, amp], i) => f.layer(H.rows[i], 1 + i * 0.12, { x: -70 + Math.round(Math.sin(t * 1.1 - i * 0.8) * amp), y: y - H.rows[i].h + Math.round((1 - near) * 40) }));
  }

  D.scene({
    id: 'arise',
    textArea: 'top',
    verses: {
      '9:1': 'Out of the dark of a stone house, through its great arch: a boat with one sail comes over the shining lake to its own city.',
      '9:2': 'Two men carry a third in out of the light on his bed, and set him down at Jesus’ feet. Jesus bends toward him.',
      '9:3': 'A cloud crosses the lake. In the shadow by the wall two scribes put their heads together.',
      '9:4': 'Jesus turns to them; one looks at the floor.',
      '9:5': 'He holds a hand out over the man on the bed.',
      '9:6': 'The light comes back. The man sits up on his bed, and then he stands.',
      '9:7': 'With his bed rolled under his arm he walks out through the arch into the morning, and away along the shore.',
      '9:8': 'The whole lake turns gold. On the shore the people look up and lift their hands.',
      '9:9': 'A green road under old sycamores. Matthew sits at his counter; Jesus calls him, and he gets up and goes, leaving the coins.',
      '9:10': 'Evening, and lamps under Matthew’s vine. Publicans come in from both sides and sit down at the table with Jesus.',
      '9:11': 'Two Pharisees look over the wall, and one points.',
      '9:12': 'Jesus turns to them from the middle of the table.',
      '9:13': 'He holds out his hand; the Pharisees go away along the wall.',
      '9:14': 'John’s disciples come and stand at the end of the table, thin and dusty, with a question.',
      '9:15': 'The guests are glad in the lamplight; then the lamps sink low, and every head goes down.',
      '9:16': 'A man holds up an old cloak with a patch of new cloth in it. The patch pulls, and the cloak tears.',
      '9:17': 'New wine in an old skin, and it bursts and runs out; new wine in a new skin, and it holds.',
      '9:18': 'A ruler comes in out of the dusk and kneels down before the table, his hand held out.',
      '9:19': 'Amber light on the road. The ruler hurries ahead, and Jesus follows him, and the disciples.',
      '9:20': 'A woman comes up behind Jesus in the crowd, goes down on her knees, and reaches for the hem of his robe.',
      '9:21': 'Her hand is on the hem. A light begins there.',
      '9:22': 'Jesus turns round and sees her. She gets to her feet, whole.',
      '9:23': 'Moonlight in the ruler’s house. The girl lies still under the window while pipers play and women wail.',
      '9:24': 'Jesus lifts his hand: she sleeps. They laugh at him, pointing.',
      '9:25': 'The room is empty of them. He takes her by the hand; she sits up, and stands, and day comes in at the window.',
      '9:26': 'Beyond the window, village after village lights its lamps with the news.',
      '9:27': 'Dusk under the trees. Two blind men come feeling their way after him, crying out.',
      '9:28': 'The house of the arch, but dark, as they have it. They stand before him with lifted faces.',
      '9:29': 'He reaches out and touches their eyes.',
      '9:30': 'And there is the arch, the lake, the mountains and the light. They turn and look. He lifts a finger: tell no one.',
      '9:31': 'They are already out on the shore, one running each way, telling everyone.',
      '9:32': 'Red evening under the trees. A man is led to him who cannot speak, a shadow close about his head.',
      '9:33': 'The shadow lifts away through the leaves, and the man lifts his hand and speaks; the people marvel.',
      '9:34': 'The Pharisees point at him, and turn their backs.',
      '9:35': 'Broad day over all the country. He walks the road through the corn from village to village.',
      '9:36': 'From a hilltop he looks down on the people wandering in the valley like sheep, and lays his hand on his heart.',
      '9:37': 'The corn stands gold to the foot of the mountains, and only two are reaping it.',
      '9:38': 'They bow their heads and pray; one after another, reapers come into the field.',
    },
    setup(k) {
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 485, [0xfffaf0, 0xfce8cc, 0xe8c8b8, 0xc8a8b0], 0.45);
      return { mem: {}, arch: paintArch(k), road: paintRoad(k), vine: paintVine(k), chamber: paintChamber(k), harvest: paintHarvest(k), cloud, boat: D.paintBoat(k, 84, true),
        shoreTree: D.paintPlant(k, 'oak', 486, 0.62, [0xe8e08c, 0xb8bc5c, 0x849c4c, 0x5c7c40, 0x3c5c38]), oak: D.paintPlant(k, 'oak', 487, 1.3, [0xe8d870, 0xb0b04c, 0x7c8c40, 0x546c38, 0x344c30]), stars: D.makeStars(150, 520, 170) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      const late = n >= 28 && n <= 29, sky = late && n === 29 && v > 3.4 ? 'glory' : skyOf(n);
      D.daylight(f, s, SKIES, sky, { arch: 158, road: 190, vine: 170, chamber: 150, harvest: 146 }[where], 2);
      f.haze = 0.09; f.wash = 0.5;
      ({ arch, road, vine, chamber, harvest })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, n = A.n;
      if (A.where === 'arch') {
        const k = (n >= 3 && n <= 5 ? 0.12 : 0.34) * A.sight;
        // dust turning in the light that comes in
        for (let i = 0; i < 46; i++) { const u = D.mod(h2(i, 501) + t * 0.012, 1), x = 120 + h2(i, 502) * 260 - u * 30 + Math.sin(t * 0.4 + i) * 6, y = 130 + u * 120; f.add(x, y, k * 0.8, k * 0.7, k * 0.45); }
      }
      if (A.where === 'road') {
        for (const [x, sp, a] of [[120, 24, 0.7], [268, 34, 0.9], [404, 22, 0.6]]) D.shaft(f, t, x, 236, (n === 9 ? 0.7 : n <= 22 ? 0.8 : 0.4) * a, { spread: sp, lean: 90, color: n === 9 ? 0xfcf8b8 : 0xffd090 });
        if (A.touch > 0) for (let i = 0; i < 22; i++) { const u = D.mod(h2(i, 503) + t * 0.3, 1), a = i * 2.4 + t * 0.7, x = f.sx(258, 1) + Math.cos(a) * (3 + u * 16), y = 226 - u * 34; f.add(x, y, A.touch * (1 - u), A.touch * 0.8 * (1 - u), A.touch * 0.4 * (1 - u)); }
        if (A.shade > 0.02) { const rise = (1 - A.shade) * 120, x = f.sx(272, 1); D.particles(t, 0.07, 2.4, (i, age, u) => f.puff(x + Math.sin(i * 1.7 + age * 2) * 13, 188 - rise - age * 7 + Math.cos(i) * 9, 6 + u * 9, 1.1 * A.shade * Math.sin(u * Math.PI), 0x1c1030)); }
        for (let i = 0; i < 12; i++) { const u = D.mod(h2(i, 504) + t * 0.05, 1), x = D.mod(h2(i, 505) * 520 + u * 60, 500), y = 60 + u * 190; f.blend(x + Math.sin(t + i) * 8, y, 0xd8c860, 0.8); f.blend(x + 1 + Math.sin(t + i) * 8, y, 0x9c9440, 0.8); }
      }
      if (A.where === 'vine') D.particles(t, 0.5, 5, (i, age, u) => f.add(164 + (i % 3) * 78 + Math.sin(age * 2 + i) * 12, 204 - age * 12, 0.7 * (1 - u), 0.42 * (1 - u), 0.14 * (1 - u)));
      if (A.where === 'chamber') for (let i = 0; i < 26; i++) { const u = D.mod(h2(i, 506) + t * 0.02, 1); f.add(140 + h2(i, 507) * 200 - u * 24, 80 + u * 150, 0.18, 0.2, 0.26); }
      if (A.where === 'harvest') D.particles(t, 0.12, 6, (i, age, u) => f.add(h2(i, 508) * 480 + age * 9, 250 - h2(i, 509) * 110 - age * 5, 0.6 * Math.sin(u * 3.14), 0.44 * Math.sin(u * 3.14), 0.16 * Math.sin(u * 3.14)));
    },
  });
})(globalThis.Diorama);
