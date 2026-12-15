// Exodus 1. The land of Goshen and the delta beyond it, with the pyramids small on the horizon. On the left,
// the Hebrew village of mud-brick houses among palms, where Jacob comes in with his sons and, after the
// quiet of Joseph's tomb, the houses and the people multiply. In the middle, the brick fields under a
// white sky: a mud pit, rows of bricks drying, men bent to the work and carrying, taskmasters with rods,
// and the walls of the treasure city rising course by course. On the right, the painted hall of the new
// king, where he takes counsel and calls in the midwives; a night when the midwives save a son alive;
// two houses built for them; and last, a red evening on the terrace above the river, where Pharaoh
// gives his charge.
// Its own: straight lines. Egypt is ruled and measured: strips of flax and water, bricks in ranks running
// to the horizon, a battered wall too big for the frame, columns thick as houses. People are the small,
// uncounted, crowding thing in it.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const WORLD_W = 1980;
  const HORIZON = 158;
  const FEET = 234;
  const PIT = 500, CITY = 590, HALL = 930, THRONE = 1262, TERRACE = 1480;
  // the village, back to front: [x, feet row, width, height]; it grows as the list goes on (1:7, 1:20)
  const HOUSES = [[96, 196, 44, 30], [214, 194, 40, 28], [40, 208, 52, 38], [330, 198, 46, 30], [158, 206, 48, 36], [272, 204, 50, 40], [392, 200, 44, 32], [446, 196, 40, 34], [18, 192, 38, 30], [368, 190, 40, 30]];
  const MIDWIFE_HOUSES = [408, 336];

  const SKIES = {
    gold: { cols: [0x4a5a8a, 0x8a8aa0, 0xd8b890, 0xf0d0a0, 0xfce8c4], amb: [1.04, 0.94, 0.82] },
    dusk: { cols: [0x241c3c, 0x4a2e52, 0x8a4a5a, 0xc0705a, 0xe09a6a], amb: [0.76, 0.6, 0.6] },
    day: { cols: [0x5a88c0, 0x90b0d0, 0xd0d4c8, 0xe8e0c8, 0xf6eed8], amb: [1.04, 1.0, 0.92] },
    court: { cols: [0x6a7aa0, 0xa0a8b8, 0xdcd0b8, 0xecdcbc, 0xf8ecd4], amb: [1.0, 0.96, 0.88] },
    glare: { cols: [0xb8a888, 0xd8c8a4, 0xecdcb8, 0xf6e8c8, 0xfff4de], amb: [1.16, 1.04, 0.86] },
    night: { cols: [0x060818, 0x0c1028, 0x161c40, 0x1e2650, 0x283058], amb: [0.4, 0.42, 0.6] },
    blood: { cols: [0x2a1424, 0x5a1e2c, 0x9a3428, 0xc85a30, 0xe88a44], amb: [0.92, 0.62, 0.52] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const PLACE = (n) => (n <= 7 ? 'village' : n <= 10 ? 'hall' : n <= 14 ? 'field' : n <= 16 ? 'hall' : n === 17 ? 'village' : n <= 19 ? 'hall' : n <= 21 ? 'village' : 'river');
  const skyName = (n) => (n <= 5 ? 'gold' : n === 6 ? 'dusk' : n === 7 || n === 20 || n === 21 ? 'day' : n === 17 ? 'night' : n >= 11 && n <= 14 ? 'glare' : n === 22 ? 'blood' : 'court');
  const SUN = { gold: [120, 150], dusk: [380, 196], day: [300, 50], court: [1100, 70], glare: [700, 24], night: [300, 320], blood: [330, 148] };
  const CAM = { village: 0, field: 430, hall: 935, river: TERRACE };

  const SONS = ['reuben', 'simeon', 'levi', 'judah', 'issachar', 'zebulun', 'benjamin', 'dan', 'naphtali', 'gad', 'asher'];
  const SON_LOOK = ['son', 'son2', 'shem', 'ham', 'japheth', 'enos', 'cainan', 'mahalaleel', 'jared', 'lamech2', 'haran'];
  const NAMED = { 2: [0, 1, 2, 3], 3: [4, 5, 6], 4: [7, 8, 9, 10] };
  const START = { jacob: 330, joseph: 120, king: THRONE, sh: HALL + 60, pu: HALL + 80, tm1: 560, tm2: 760, c1: THRONE - 70, c2: THRONE - 90, mother: 160 };
  SONS.forEach((k, i) => (START[k] = 470 + i * 8));

  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    if (n <= 5) {
      // Jacob comes in with his sons; Joseph, in Egyptian dress, goes out to meet them
      at.jacob = { x: n === 1 ? lerp(330, 250, clamp(v / 4, 0, 1)) : 250, dir: -1, old: true, hold: 'staff', hand: [3, -13], smile: n === 5 };
      at.joseph = { x: 214, dir: 1, hand: n === 1 ? [7, -14] : n === 5 ? [6, -18] : null, smile: true };
      SONS.forEach((k, i) => {
        const named = (NAMED[n] || []).includes(i);
        at[k] = { person: SON_LOOK[i], x: 276 + i * 16, dir: -1, pose: named ? 'raise' : 'stand', look: named ? 'up' : 'ahead' };
      });
    }
    if (n >= 8 && n <= 10 || n >= 15 && n <= 16 || n >= 18 && n <= 19) {
      at.king = { person: 'newking', x: n === 10 ? THRONE - 26 : THRONE, dir: -1, pose: n === 8 || n === 15 ? 'sit' : 'stand', y: n === 8 || n === 15 ? 206 : undefined, hand: n === 9 ? [8, -14] : n === 10 ? [6, -20] : n === 16 ? [8, -10] : n === 18 ? [8, -18] : null, look: n === 8 ? 'ahead' : 'down' };
      if (n <= 10) { at.c1 = { person: 'egyptian', x: THRONE - 70, dir: 1, look: n === 10 ? 'up' : 'ahead', pose: n === 8 ? 'kneel' : n === 10 ? 'raise' : 'stand' }; at.c2 = { person: 'taskmaster', x: THRONE - 96, dir: 1, hand: n === 10 ? [7, -16] : null }; }
      else {
        at.sh = { person: 'shiphrah', x: THRONE - 64, dir: 1, pose: n === 15 || n === 18 ? 'kneel' : 'stand', look: n === 16 ? 'down' : 'ahead', hand: n === 19 ? [7, -14] : null };
        at.pu = { person: 'puah', x: THRONE - 84, dir: 1, pose: n === 15 || n === 18 ? 'kneel' : 'stand', look: n === 16 ? 'down' : 'ahead', hand: n === 19 ? [6, -10] : null };
      }
    }
    if (n >= 11 && n <= 14) {
      at.tm1 = { person: 'taskmaster', x: 568, dir: -1, hold: 'staff', pose: n >= 13 ? 'raise' : 'stand', hand: n >= 13 ? null : [3, -13] };
      at.tm2 = { person: 'taskmaster', x: 760, dir: -1, hold: 'staff', hand: [3, -13], look: n === 12 ? 'down' : 'ahead' };
    }
    if (n === 17) {
      // night: a son born, and the midwives keep him alive
      at.mother = { person: 'daughter', x: 150, dir: 1, pose: 'sit', look: 'up', smile: true };
      at.sh = { person: 'shiphrah', x: 176, dir: -1, hold: 'baby', hand: [3, -15], smile: true };
      at.pu = { person: 'puah', x: 196, dir: -1, hold: 'fire', hand: [5, -14] };
    }
    if (n === 21) {
      at.sh = { person: 'shiphrah', x: MIDWIFE_HOUSES[0] - 24, dir: -1, smile: true, hand: [6, -16] };
      at.pu = { person: 'puah', x: MIDWIFE_HOUSES[1] - 24, dir: 1, smile: true };
    }
    if (n === 22) at.king = { person: 'newking', x: TERRACE + 170, dir: 1, pose: 'stand', hand: [9, -16], look: 'ahead' };
    return at;
  }

  // the Hebrews: a crowd of a given size spread between x0 and x1, some at work
  const FOLK = ['son', 'son2', 'daughter', 'daughter2', 'shemwife', 'hamwife', 'japhethwife', 'shem', 'ham', 'japheth', 'wife', 'noahwife'];
  function crowd(f, count, x0, x1, seed, t, mode) {
    const people = [];
    for (let i = 0; i < count; i++) people.push({ i, x: x0 + h2(i, seed) * (x1 - x0), back: (i * 7) % 3 });
    people.sort((a, b) => b.back - a.back);
    for (const { i, x, back } of people) {
      const P = f.at(1);
      const o = { who: FOLK[i % FOLK.length], figure: 'crowd', dir: h2(i, seed + 1) > 0.5 ? 1 : -1, frame: t * 3 + i };
      let px = x;
      if (mode === 'work') {
        if (i % 3 === 0) { // carrying bricks from the pit to the walls
          const k = (t * 0.06 + h2(i, seed + 2)) % 1, out = k < 0.5;
          px = PIT + 30 + (out ? k * 2 : (1 - k) * 2) * 190; o.dir = out ? 1 : -1; o.pose = 'walk';
          if (out) { o.hold = 'sack'; o.hand = [4, -14]; }
        } else o.pose = 'work';
      } else if (mode === 'still') o.pose = i % 4 === 0 ? 'sit' : 'stand';
      else if (i % 5 === 0) { o.pose = 'walk'; px = x + Math.sin(t * 0.3 + i) * 12; o.dir = Math.cos(t * 0.3 + i) > 0 ? 1 : -1; }
      D.person(P, Math.round(px), FEET + 4 - back * 10, o);
    }
  }

  const MUD = [0xe4c4a0, 0xc8a07c, 0xa47c60, 0x785848];
  function paintHouse(k, i, [, , w, h], cols) {
    const L = k.layer(w + 14, h + 16), base = L.h - 1;
    D.paintHouse(L, 2, base, { w, h, cols: cols || MUD, side: 9, windows: [[w - 13, 8]], door: 6 + (i % 3) * 6, doorH: 20, seed: 300 + i });
    if (i % 2) { for (const x of [8, w - 8]) L.rect(x, base - h - 12, 2, 12, PAL.wood[2]); for (let x = 4; x < w - 2; x++) for (let y = 0; y < 4; y++) L.put(x, base - h - 14 + y, (x * 2 + y) % 5 < 2 ? 0x8c9458 : 0xb8a868); } // a reed awning on the roof
    else { L.ellipse(w * 0.6, base - h - 3, 4, 4, MUD[2]); L.ellipse(w * 0.6 - 1, base - h - 4, 2, 2, MUD[0]); }
    return L;
  }

  // The treasure city: leaning walls of mud brick, buttressed, with a gate, and the earth ramp up which
  // the bricks are dragged.
  function paintCity(k) {
    const W = 350, H = 150, L = k.layer(W, H);
    const face = (x0, x1, top, lean) => {
      for (let y = top; y < H; y++) { const d = (y - top) * lean; for (let x = Math.round(x0 - d); x <= x1 + d; x++) {
        const bay = D.mod(x - x0, 26), row = Math.floor(y / 4), joint = y % 4 === 0 || (x + (row % 2) * 4) % 8 === 0;
        let tone = 0.5 + vnoise(x / 18, y / 10, 305) * 1.1 + (bay > 18 ? 1.1 : bay < 3 ? -0.5 : 0) + (joint ? 0.6 : 0);
        L.put(x, y, y - top < 2 ? MUD[0] : MUD[clamp(Math.floor(tone + bayer(x, y) * 0.7), 0, 3)]);
      } }
      for (let x = x0; x < x1 - 4; x += 10) L.ellipse(x + 4, top, 4, 5, MUD[1]);
    };
    face(84, 320, 46, 0.06); face(96, 140, 16, 0.07); face(262, 306, 16, 0.07);
    L.rect(176, 82, 40, 68, MUD[0]); L.rect(181, 88, 30, 62, 0x241a1e); L.rect(172, 76, 48, 7, 0xc85c44);
    for (let y = 60; y < H; y++) for (let x = Math.round(96 - (y - 60) * 1.06); x < 96; x++) L.put(x, y, y - 60 < (96 - x) / 1.06 + 2 ? 0xe8d0a8 : vnoise(x / 9, y / 4, 306) > 0.5 ? 0xb8946c : 0x9c7858);
    for (let x = 226; x <= 262; x += 12) L.rect(x, 30, 2, H - 30, PAL.wood[2]);
    for (let y = 40; y < H; y += 18) { L.rect(222, y, 46, 2, PAL.wood[1]); L.line(226, y + 18, 238, y, PAL.wood[3]); }
    return L;
  }

  // The king's hall: columns like papyrus stems, thick as houses; a night-blue ceiling of gold stars; on
  // the wall between, kings drawn three times the height of a man.
  function paintHall(k) {
    const W = 492, L = k.layer(W, 270), wall = [0xe8c48c, 0xd0a46c, 0xac8054];
    for (let x = 0; x < W; x++) for (let y = 0; y < 206; y++) {
      let c = wall[clamp(Math.floor(vnoise(x / 20, y / 14, 307) * 1.4 + (y < 80 ? (80 - y) / 50 : 0) + bayer(x, y) * 0.7), 0, 2)];
      if (y < 40) c = (x % 14 === 7 && y % 10 === 4) || (x % 14 === 0 && y % 10 === 9) ? 0xf0cc78 : 0x20305c;
      else if (y < 48) c = y === 40 || y === 47 ? 0xf0cc78 : (x >> 2) % 3 === 0 ? 0xb44838 : (x >> 2) % 3 === 1 ? 0x2c7c80 : 0xf0e4c8;
      else if (y > 186) c = y < 190 ? 0xf0cc78 : (x >> 3) % 2 ? 0x24485c : 0x2c5c70;
      L.put(x, y, c);
    }
    D.paintLand(L, { line: 206, seed: 308, cols: [0x5c5058, 0x4c424c, 0x3c343e], swell: 0.5, over: (x, y) => (Math.abs(x - 246) < 150 + (y - 206) * 0.9 && Math.abs(x - 246) > 144 + (y - 206) * 0.8 ? 0xc89c54 : D.mod((x - 246) * 30 / (y - 176), 26) < 0.7 || [214, 226, 244].includes(y) ? 0x302832 : null) });
    // a painted king, striding, the way they drew themselves
    const giant = (cx, dir) => {
      const p = (dx, dy, w, h, c) => L.rect(dir > 0 ? cx + dx : cx - dx - w, 184 + dy, w, h, c), skin = 0xa85838, gold = 0xe4b454;
      p(-14, -34, 7, 34, skin); p(8, -34, 7, 34, skin); p(-14, -3, 13, 3, skin); p(8, -3, 13, 3, skin);
      L.poly([[cx - 12, 132], [cx + 12, 132], [cx + 17 * 1, 156], [cx - 15, 156]], (x, y) => ((x + y) % 5 === 0 ? 0xc8bca0 : 0xf4ecd8));
      p(-11, -80, 22, 28, skin); p(-13, -80, 26, 6, gold); p(-5, -100, 13, 16, skin); p(6, -93, 4, 3, skin); p(-8, -108, 15, 12, 0x2c5ca0); p(-9, -98, 6, 18, 0x2c5ca0); p(5, -104, 4, 4, gold);
      p(10, -78, 22, 5, skin); p(30, -110, 2, 112, gold); p(-17, -76, 6, 30, skin);
    };
    giant(124, 1); giant(410, -1);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 15; i++) if (h2(i, r + 40) > 0.15) { const x = 186 + r * 13, y = 58 + i * 8; L.rect(x, y, 3 + h2(i, r) * 5, 2, r % 2 ? 0x2c5c70 : 0xa84434); if (h2(i, r + 9) > 0.5) L.rect(x + 2, y + 3, 3, 3, 0x2c5c70); } // signs
    for (const cx of [52, 254, 470]) {
      for (let y = 66; y < 214; y++) { const w = 19 + Math.sin(clamp((y - 66) / 148, 0, 1) * 2.6) * 4; for (let d = -w; d <= w; d++) { const u = d / w, band = y > 196 ? 0x3c7c58 : (y - 66) % 44 < 6 ? ((y - 66) % 44 < 2 ? 0xf0cc78 : 0xb44838) : null; L.put(cx + d, y, band && u < 0.5 ? band : [0xf8ecd0, 0xe4cca4, 0xbc9c7c, 0x84685c][clamp(Math.floor((u + 0.7) * 1.9 + bayer(cx + d, y) * 0.8), 0, 3)]); } }
      for (let y = 40; y < 68; y++) { const w = 18 + Math.pow((68 - y) / 28, 2) * 16; for (let d = -w; d <= w; d++) L.put(cx + d, y, y < 43 ? 0xf0cc78 : D.mod(Math.round((d / w) * 20), 5) < 2 ? 0x3c7c58 : d > w * 0.5 ? 0x84685c : 0x7cb48c); }
      L.rect(cx - 26, 212, 52, 6, (x, y) => (y < 214 ? 0xe4d4bc : 0x9c8878));
    }
    // the dais, the throne, its canopy
    const tx = THRONE - HALL;
    L.rect(tx - 34, 212, 74, 8, (x, y) => (y < 214 ? 0xf8ecd0 : 0xbca488)); L.rect(tx - 24, 204, 56, 8, (x, y) => (y < 206 ? 0xf8ecd0 : 0xbca488));
    L.rect(tx - 8, 180, 24, 24, (x, y) => (y === 180 || x === tx - 8 ? 0xfce49c : (x + y) % 6 < 2 ? 0x2c5c70 : 0xd8a44c)); L.rect(tx + 12, 152, 6, 52, (x) => (x < tx + 14 ? 0xfce49c : 0xb47c38));
    return L;
  }
  D.scene({
    id: 'bondage',
    textArea: 'top',
    verses: {
      '1:1': 'Gold morning in Goshen. Old Jacob comes in among the mud-brick houses with his sons, and Joseph goes out to meet him.',
      '1:2': 'Reuben, Simeon, Levi and Judah lift their hands as they are named.',
      '1:3': 'Then Issachar, Zebulun and Benjamin.',
      '1:4': 'Then Dan, Naphtali, Gad and Asher.',
      '1:5': 'Seventy souls: wives and children fill the village behind them, and Jacob smiles.',
      '1:6': 'Dusk. Joseph is dead, and all that generation: the village stands empty, and a tomb among the palms.',
      '1:7': 'Day again, and the land is filled: houses crowd the village and the people are everywhere.',
      '1:8': 'A painted hall. A new king sits on the throne, his counsellors bowed before him.',
      '1:9': 'He stands and points out toward Goshen: they are more and mightier than we.',
      '1:10': 'He lifts his hand: let us deal wisely with them.',
      '1:11': 'A white sky over the brick fields. Taskmasters with rods stand over the Hebrews, and the walls of a treasure city begin to rise.',
      '1:12': 'Yet the more they are afflicted, the more of them there are; the walls climb higher.',
      '1:13': 'The taskmasters raise their rods; the work goes on with rigour.',
      '1:14': 'Mortar and brick: men bent over the pit, men carrying, rows of bricks drying, and the city walls standing tall.',
      '1:15': 'In the hall, the two Hebrew midwives, Shiphrah and Puah, kneel before the king.',
      '1:16': 'He leans toward them and gives his order.',
      '1:17': 'Night in Goshen. By lamplight a mother sits at her door, and the midwife holds up her newborn son, alive.',
      '1:18': 'In the hall the king rises in anger: why have ye done this thing?',
      '1:19': 'The midwives stand and answer him.',
      '1:20': 'Day in Goshen: the people multiply, more than ever.',
      '1:21': 'Two new houses are built for the midwives, and they stand smiling at their doors.',
      '1:22': 'A red evening on the terrace above the river. Pharaoh points to the Nile and gives his charge.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 112);
      const FIELD = [0xc4d08c, 0x9cb864, 0x74984c, 0x58783c], SILT = [0xd8c0a0, 0xbca080, 0x9c7c62, 0x7c5e4c], YARD = [0xdcc49c, 0xc8a880, 0xa88864];
      const brown = (x, y) => (x - 478) / 60 > vnoise(x / 20, y / 8, 309) * 0.8 + bayer(x, y) * 0.3;
      D.paintLand(ground, {
        top: 158, line: 164, seed: 301, swell: 0.7,
        cols: (x, y) => (x > TERRACE - 40 ? YARD : brown(x, y) ? SILT : y > 206 + Math.sin(x / 40) * 3 ? YARD : FIELD),
        marks: [['grass', 2, [0xb8c070, 0x8c9c50, 0x5c7040], (x, y) => x < 470 && y < 206], ['clod', 3, [0xe4d0b0, 0, 0x6c5040], (x) => x > 500 && x < 920], ['grass', 1, [0xb0b468, 0x848c4c, 0x5c6438], (x, y) => x < 470 && y > 206]],
        over: (x, y) => {
          if (x > TERRACE - 30) {
            if (y > 169 && y < 218) return false; // the river
            if (y >= 218) { const r = y < 224 ? 9 : Math.floor(Math.log(y - 214) * 4); return y === 218 ? 0xfcf0d8 : y < 224 ? 0xbca088 : y % 13 === 4 || D.mod(x - 1720 + r * 22, 44 + (y - 224)) < 1 ? 0x9c8470 : vnoise(x / 30, y / 9, 310) > 0.5 ? 0xe4d0b0 : 0xd4bc98; }
            return 0x7c9054;
          }
          if (brown(x, y) || y > 206) return null;
          // strips of blue flax and green barley, with ditches of water between
          const strip = D.mod(x * 0.16 + (y - 164) * 2.6, 30);
          return strip < 1.6 ? 0x84b0bc : strip < 12 && h2(x, y) < 0.42 ? (h2(y, x) < 0.5 ? 0x88a0dc : 0x6c84c8) : null;
        },
      });
      // the pyramids along the horizon
      const far = k.layer(1000, 60);
      for (let x = 0; x < far.w; x++) for (let y = 54 + Math.round(Math.sin(x / 50) * 2); y < 60; y++) far.put(x, y, 0xd0c090);
      for (const [cx, hh] of [[180, 44], [246, 30], [390, 22], [640, 46], [716, 34], [758, 18]]) for (let y = 0; y < hh; y++) for (let dx = -y * 1.25; dx <= y * 1.25; dx++) far.put(cx + dx, 56 - hh + y, dx > y * 0.35 ? (y % 3 ? 0xc49c7c : 0xb48c70) : y < 4 ? 0xfff4dc : y % 3 ? 0xf0d8b0 : 0xe4c8a0);
      const palms = [1.1, 0.95, 1.2, 0.8, 1.25, 1.0].map((size, i) => D.paintPlant(k, 'date', 311 + i, size));
      const reeds = D.paintPlant(k, 'papyrus', 317, 1.2);
      const houses = HOUSES.map((house, i) => paintHouse(k, i, house));
      const midwife = MIDWIFE_HOUSES.map((x, i) => paintHouse(k, i * 2 + 1, [0, 0, 56, 44], [0xf8ecd4, 0xe4ccac, 0xc0a084, 0x907060]));
      const tomb = k.layer(74, 44); // a square tomb under a small stone point
      tomb.poly([[8, 43], [12, 16], [62, 16], [66, 43]], (x, y) => (y < 19 ? 0xfcf0d8 : x > 56 ? 0xa8907c : 0xdcc8a8)); tomb.poly([[22, 16], [37, 0], [52, 16]], (x) => (x > 39 ? 0xb49c84 : 0xf4e4c8)); tomb.rect(32, 26, 11, 18, 0x2c2228);
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'bars', 318, [0xf09060, 0xb04840, 0x702838], 0.6);
      return { ground, far, palms, reeds, houses, midwife, tomb, cloud, city: paintCity(k), hall: paintHall(k), stars: D.makeStars(300, 900, 160), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n), place = PLACE(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM[place], 4));
      f.haze = sky === 'glare' ? 0.16 : 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      f.wash = sky === 'glare' ? 0.5 : 0.7;
      if (night < 0.45 && place !== 'hall') D.shine(f, sx, sy, n === 22 ? { r: 17, halo: 100, cols: [0xffd080, 0xf87c40] } : sky === 'glare' ? { r: 12, halo: 110 } : undefined); else D.overcast(f);
      const red = s.track('red', n === 22 ? 1 : 0, 2);
      if (red > 0.01) D.drift(f, t, A.cloud, 0.05, 0.8, { y: 66, reveal: red });
      D.drawStars(f, t, A.stars, night);

      f.layer(A.far, 0.2, { y: HORIZON - 50 });
      if (f.camX > 1100) D.drawSea(f, t, 170, [0xf0c898, 0x8c9c94, 0x5c7c80, 0x44606c], 0.15);
      f.layer(A.ground, 1, { y: 158 });
      // palms along the village and on the far bank
      [[70, 188], [186, 186], [306, 200], [420, 186], [TERRACE + 56, 168], [TERRACE + 404, 168]].forEach(([x, y], i) => D.place(f, A.palms[i], x, y));
      if (place === 'river') for (const x of [TERRACE + 20, TERRACE + 444]) D.place(f, A.reeds, x, 222, { flat: true });

      // the village grows: five houses, then eight, then ten (1:7, 1:20)
      const many = n >= 7 && n !== 17 ? (n >= 20 ? 10 : 8) : 5;
      HOUSES.map(([x, y], i) => [x, y, i]).filter(([, , i]) => i < many).sort((a, b) => a[1] - b[1]).forEach(([x, y, i]) => D.place(f, A.houses[i], x + 24, y));
      // Joseph's tomb (1:6 on), and the houses God made for the midwives (1:21)
      if (n >= 6) D.place(f, A.tomb, 254, 214, { reveal: s.track('tomb', 1, 3) });
      const mw = s.track('mw', n === 21 ? 1 : 0, 3);
      if (mw > 0.01) A.midwife.forEach((L, i) => D.place(f, L, MIDWIFE_HOUSES[i], 220 + i * 3, { grow: mw }));
      // the treasure city rising (1:11-14), and finished for good after
      const rise = s.track('rise', n < 11 ? 0 : n === 11 ? 0.35 : n === 12 ? 0.6 : n === 13 ? 0.8 : 1, 4);
      if (rise > 0.01) D.place(f, A.city, CITY + 175, 212, { grow: rise, flat: true });
      // the mud pit and the bricks drying in rows
      const P = f.at(1);
      P.ellipse(PIT, FEET + 8, 44, 11, 0xb8946c); P.ellipse(PIT, FEET + 9, 40, 9, (x, y) => (vnoise(x / 7, y / 2, 319) > 0.6 ? 0x84604c : 0x5c4038));
      const bricks = Math.floor(s.track('bricks', n < 11 ? 4 : n === 11 ? 20 : n === 12 ? 40 : n === 13 ? 60 : 98, 4));
      for (let i = 0; i < bricks; i++) { const row = 6 - Math.floor(i / 14), z = 0.55 + row * 0.11, bx = 720 + ((i % 14) - 6.5) * 25 * z, by = Math.round(216 + row * 4 + row * row * 0.75), w = Math.round(13 * z), h = Math.round(4 * z); P.rect(bx, by, w, h + 1, (x, y) => (y < by + 2 ? 0xd8a47c : 0x7c4c3c)); }
      

      f.layer(A.hall, 1, { x: HALL, y: 0 });

      // the Hebrews
      if (n === 5) crowd(f, 14, 20, 250, 330, t, 'still');
      if (n === 7 || n === 20) crowd(f, n === 20 ? 26 : 18, 8, 460, 331, t, 'live');
      if (n === 21) crowd(f, 12, 8, 330, 331, t, 'live');
      if (n >= 11 && n <= 14) crowd(f, n === 11 ? 8 : n === 12 ? 14 : 18, PIT - 30, PIT + 160, 332, t, 'work');

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => (place === 'hall' ? FEET + 4 : place === 'river' ? 244 : FEET + 2), spread: n <= 5 ? 22 : 8, walk: () => ({}) });

      // light: the hall lamps, the lamp at the door at night, the counsel and the charge
      if (place === 'hall') for (const x of [HALL + 92, HALL + 296, HALL + 424]) { P.rect(x - 1, 196, 3, 26, 0x7c5434); P.ellipse(x, 195, 8, 3, 0xd8a44c); D.fire(P, t + x, x, 193, 4, 15); f.light(x, 188, 100, 0.45, 1); }
      if (n === 17) { f.light(184, FEET - 14, 100, 0.8, 1); }
      const halo = s.track('lMid', n === 17 || n === 21 ? 1 : 0, 2);
      if (halo > 0.01) f.light(n === 21 ? 420 : 176, FEET - 20, 40, halo * 0.5, 1);
      if (n === 22) { f.light(TERRACE + 330, 176, 130, 0.5, 1); }
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // dust over the brick fields
      if (n >= 11 && n <= 14) for (let i = 0; i < 40; i++) f.blend(((h2(i, 1) * 520 + t * 8) % 520) - 20, FEET - 10 - h2(i, 3) * 40 + Math.sin(t + i) * 2, PAL.sand[1], 0.25);
    },
  });
})(globalThis.Diorama);
