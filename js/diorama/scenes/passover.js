// Exodus 12. One Hebrew house, cut away so that we see in: a hearth, a low table, a family. Its door
// opens on a lane, and the lane runs east past the walls and gate of Rameses to the open desert and the
// tents of Succoth. A new moon for the beginning of months; a lamb chosen and kept; evening, and blood
// struck on the two side posts and the lintel; the meal eaten by firelight in haste, staff in hand. At
// midnight a cold light goes through the land and passes over the marked door; red cries at the city;
// Pharaoh at his gate sending them out. Then the multitude goes out with kneading troughs on their
// shoulders, flocks and herds, under the moon, and bakes unleavened cakes at Succoth; the ordinance is
// given there among the tents, and at dawn the hosts of the LORD march out by their armies.
// Its own: inside and outside. One mud-brick house cut open, amber within and blue without, and a door
// between them that the whole chapter turns on; then the pylons of Rameses under a red sky, and a camp of
// fires in silver sand.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const WORLD_W = 1340;
  const HORIZON = 172;
  const FEET = 232;
  const HOUSE = 64, HOUSE_W = 300, DOOR = 330, TABLE = 220, HEARTH = 140, NEIGH = 470, GATE = 780, SUCCOTH = 1180;

  const SKIES = {
    day: { cols: [0x5a88c4, 0x94b4d4, 0xd8d8cc, 0xece4cc, 0xf8f0dc], amb: [1.04, 1.0, 0.94] },
    newmoon: { cols: [0x2a3266, 0x5a5a88, 0xb08890, 0xe0a88c, 0xf8cc9c], amb: [0.94, 0.82, 0.78] },
    dusk: { cols: [0x22204a, 0x4a3460, 0x8a4a5e, 0xc06a5a, 0xe09464], amb: [0.78, 0.6, 0.6] },
    night: { cols: [0x04061a, 0x0a0e2a, 0x131a40, 0x1a2248, 0x222a50], amb: [0.4, 0.42, 0.6] },
    midnight: { cols: [0x020210, 0x04061a, 0x080c26, 0x0c102c, 0x101430], amb: [0.3, 0.32, 0.46] },
    cry: { cols: [0x100410, 0x22081a, 0x3a0c1c, 0x521420, 0x641a22], amb: [0.5, 0.3, 0.34] },
    moon: { cols: [0x0a1030, 0x18204a, 0x2a3460, 0x3a4470, 0x4a5478], amb: [0.56, 0.58, 0.74] },
    dawn: { cols: [0x3a4a7a, 0x7a84a4, 0xd0b0a0, 0xf0c8a0, 0xfce4bc], amb: [0.96, 0.88, 0.84] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n <= 2 ? 'newmoon' : n <= 5 ? 'day' : n === 6 || n === 7 ? 'dusk' : n <= 11 ? 'night' : n <= 13 ? 'midnight' : n <= 20 ? 'day' : n <= 22 ? 'dusk' : n <= 28 ? 'night' : n === 29 ? 'midnight' : n <= 33 ? 'cry' : n <= 36 ? 'night' : n <= 42 ? 'moon' : n <= 50 ? 'night' : 'dawn');
  const CAM = (n) => (n <= 28 ? 60 : n === 29 ? 300 : n <= 36 ? 520 : n === 37 ? 760 : 860);

  const START = { father: TABLE + 30, mother: TABLE - 20, grand: TABLE + 60, moses: 420, aaron: 400, pharaoh: GATE + 40, e1: GATE + 60, e2: GATE + 80, e3: GATE - 30, el1: 440, el2: 460, el3: 480, stranger: SUCCOTH + 70 };

  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    const fa = { person: 'son', x: TABLE + 30, dir: -1 }, mo = { person: 'jochebed', x: TABLE - 24, dir: 1 }, gr = { person: 'enos', old: true, x: TABLE + 56, dir: -1, pose: 'sit' };
    let family = n <= 28;
    if (n === 1 || n === 2) { fa.x = DOOR + 30; fa.dir = 1; fa.look = 'up'; mo.x = DOOR + 10; mo.dir = 1; mo.look = 'up'; if (n === 2) fa.hand = [8, -20]; }
    if (n === 3) { fa.x = DOOR + 60; fa.dir = 1; fa.hand = [7, -8]; mo.x = DOOR + 14; }
    if (n === 4) { fa.x = DOOR + 50; fa.dir = 1; fa.hand = [8, -14]; at.neigh = { person: 'son2', x: NEIGH - 20, dir: -1, hand: [7, -14] }; mo.x = DOOR + 14; }
    if (n === 5) { fa.x = DOOR + 56; fa.dir = 1; fa.pose = 'kneel'; fa.hand = [8, -4]; fa.look = 'down'; mo.x = DOOR + 14; }
    if (n === 6) { fa.x = DOOR + 56; fa.dir = 1; fa.pose = 'kneel'; fa.hold = 'knife'; fa.hand = [6, -8]; fa.look = 'down'; mo.x = DOOR - 30; mo.dir = 1; mo.look = 'down'; }
    if (n === 7) { fa.x = DOOR + 14; fa.dir = -1; fa.pose = 'reach'; fa.hand = [7, -24]; mo.x = DOOR + 34; mo.dir = -1; mo.hold = 'jar'; mo.hand = [3, -15]; }
    if (n >= 8 && n <= 10) { fa.pose = 'sit'; mo.pose = 'sit'; mo.x = TABLE - 30; fa.hand = n === 8 ? [7, -10] : null; mo.hand = n === 9 ? [7, -10] : null; if (n === 10) { fa.pose = 'stand'; fa.x = HEARTH + 18; fa.hand = [7, -6]; fa.look = 'down'; } }
    if (n === 11) { fa.hold = 'staff'; fa.hand = [3, -13]; mo.hold = 'staff'; mo.hand = [3, -13]; gr.pose = 'stand'; gr.hold = 'staff'; gr.hand = [3, -13]; fa.pose = 'stand'; }
    if (n === 12 || n === 13) { fa.pose = 'kneel'; fa.look = 'up'; mo.pose = 'kneel'; mo.look = 'up'; gr.look = 'up'; }
    if (n === 14) { fa.pose = 'sit'; mo.pose = 'sit'; fa.smile = mo.smile = gr.smile = true; mo.x = TABLE - 30; }
    if (n === 15) { mo.x = DOOR + 20; mo.dir = 1; mo.pose = 'work'; mo.frame = s.now * 4; fa.x = TABLE; fa.dir = -1; fa.hold = 'sack'; fa.hand = [4, -14]; }
    if (n === 16) { fa.x = DOOR + 40; fa.dir = 1; fa.pose = 'raise'; mo.x = DOOR + 20; mo.dir = 1; mo.pose = 'raise'; gr.x = DOOR + 64; gr.pose = 'raise'; gr.dir = 1; }
    if (n === 17) { fa.pose = 'kneel'; mo.pose = 'kneel'; gr.pose = 'kneel'; fa.look = mo.look = 'down'; }
    if (n === 18) { fa.x = DOOR + 40; fa.dir = 1; fa.look = 'up'; fa.hand = [7, -22]; mo.x = DOOR + 16; mo.dir = 1; mo.look = 'up'; }
    if (n === 19) { mo.x = HEARTH + 4; mo.dir = -1; mo.hold = 'fire'; mo.hand = [6, -10]; mo.look = 'down'; fa.x = TABLE + 50; }
    if (n === 20) { fa.pose = 'sit'; mo.pose = 'sit'; mo.x = TABLE - 30; fa.hand = [7, -10]; mo.hand = [7, -10]; }
    if (n >= 21 && n <= 28) {
      at.moses = { x: 430, dir: -1, old: true, hold: 'staff', hand: [3, -13] };
      at.aaron = { person: 'aaron', x: 456, dir: -1, old: true };
      if (n === 21) ['el1', 'el2', 'el3'].forEach((k, i) => (at[k] = { person: ['enos', 'jared', 'cainan'][i], figure: 'crowd', old: true, x: 370 + i * 18, dir: 1 }));
      if (n === 21) { family = false; at.moses.hand = [7, -16]; at.moses.hold = null; }
      if (n === 22) { fa.x = DOOR + 14; fa.dir = -1; fa.pose = 'reach'; fa.hand = [7, -26]; mo.x = DOOR + 40; mo.dir = -1; mo.pose = 'kneel'; mo.hold = 'jar'; mo.hand = [5, -8]; delete at.aaron; at.moses.x = 470; }
      if (n === 23) { delete at.moses; delete at.aaron; fa.pose = 'sit'; mo.pose = 'sit'; mo.x = TABLE - 30; fa.look = 'up'; }
      if (n === 24 || n === 25) { at.moses.hand = n === 24 ? [7, -16] : [8, -22]; at.moses.hold = null; fa.x = DOOR + 24; fa.dir = 1; mo.x = DOOR + 6; mo.dir = 1; if (n === 25) at.moses.look = 'up'; }
      if (n === 26) { delete at.moses; delete at.aaron; fa.pose = 'sit'; fa.look = 'down'; mo.pose = 'sit'; mo.x = TABLE - 30; }
      if (n === 27) { at.moses.x = 470; at.aaron.x = 492; fa.x = DOOR + 24; fa.dir = 1; fa.pose = 'kneel'; fa.look = 'down'; mo.x = DOOR + 6; mo.dir = 1; mo.pose = 'kneel'; mo.look = 'down'; gr.pose = 'kneel'; gr.x = DOOR + 48; gr.dir = 1; }
      if (n === 28) { delete at.moses; delete at.aaron; fa.x = DOOR + 60; fa.dir = 1; fa.pose = 'walk'; fa.frame = s.now * 3; fa.hold = 'staff'; fa.hand = [3, -13]; mo.x = DOOR + 34; mo.dir = 1; }
    }
    if (family) { at.father = fa; at.mother = mo; at.grand = gr; }
    // Egypt: the cry and the sending out (12:29-36)
    if (n >= 30 && n <= 33) {
      at.pharaoh = { person: 'newking', x: GATE + 40, dir: -1, pose: n === 30 ? 'raise' : 'stand', hand: n === 31 ? [8, -14] : n === 32 ? [7, -18] : null, look: n === 30 ? 'up' : 'ahead' };
      at.e1 = { person: 'egyptian', x: GATE + 64, dir: -1, pose: n === 30 ? 'kneel' : 'stand', look: n === 30 ? 'down' : 'ahead', hand: n === 33 ? [8, -12] : null };
      at.e2 = { person: 'egyptwoman', x: GATE + 86, dir: -1, pose: n === 30 ? 'raise' : 'stand', hand: n === 33 ? [8, -12] : null };
      if (n >= 31) { at.moses = { x: GATE - 40, dir: 1, old: true, hold: 'staff', hand: [3, -13] }; at.aaron = { person: 'aaron', x: GATE - 20, dir: 1, old: true }; }
      if (n === 33) { at.pharaoh.x = GATE + 90; at.e1.x = GATE + 10; at.e2.x = GATE + 30; }
    }
    if (n === 35 || n === 36) { at.e2 = { person: 'egyptwoman', x: GATE - 20, dir: -1, hold: 'jar', hand: [7, -12], smile: n === 36 }; at.e3 = { person: 'egyptian', x: GATE + 10, dir: -1, hand: [7, -14] }; }
    // Succoth (12:39-51)
    if (n >= 39) {
      at.moses = { x: SUCCOTH - 40, dir: 1, old: true, hold: 'staff', hand: [3, -13], look: n === 42 ? 'up' : 'ahead' };
      at.aaron = { person: 'aaron', x: SUCCOTH - 62, dir: 1, old: true, hand: n === 43 || n === 49 ? [7, -16] : null };
      if (n === 39 || n === 40 || n === 41 || n === 51) { delete at.aaron; at.moses.x = n === 51 ? SUCCOTH + 40 : SUCCOTH - 80; at.moses.pose = n === 41 || n === 51 ? 'walk' : 'stand'; at.moses.frame = s.now * 3; }
      if (n === 43 || n === 45) at.stranger = { person: 'phichol', x: SUCCOTH + 70, dir: -1, pose: n === 45 ? 'sit' : 'stand', look: 'down' };
      if (n === 44 || n === 48) at.stranger = { person: 'phichol', x: SUCCOTH + 10, dir: -1, pose: 'kneel', look: 'down' };
      if (n === 49) at.stranger = { person: 'phichol', x: SUCCOTH + 10, dir: -1, smile: true };
      if (n === 47 || n === 50) at.moses.pose = 'raise';
      if (n === 46) { at.moses.x = SUCCOTH + 26; at.moses.pose = 'sit'; at.aaron.x = SUCCOTH + 6; at.aaron.pose = 'sit'; at.aaron.dir = 1; at.moses.dir = -1; }
    }
    return at;
  }

  // the Hebrews on the move, between x0 and x1, with sacks and kneading troughs, flocks among them
  const FOLK = ['son', 'son2', 'daughter', 'daughter2', 'shemwife', 'hamwife', 'japhethwife', 'shem', 'ham', 'japheth', 'jochebed', 'amram', 'miriam'];
  function multitude(f, t, count, x0, x1, seed, mode) {
    const P = f.at(1);
    for (let i = 0; i < count; i++) {
      const back = (i * 5) % 3, span = x1 - x0;
      let x = x0 + h2(i, seed) * span, o = { who: FOLK[i % FOLK.length], figure: 'crowd', dir: 1, frame: t * 3 + i };
      if (mode === 'march') { x = x0 + ((h2(i, seed) * span + t * 12) % span); o.pose = 'walk'; if (i % 3 === 0) { o.hold = 'sack'; o.hand = [4, -14]; } }
      else if (mode === 'camp') { o.pose = i % 3 === 0 ? 'sit' : i % 3 === 1 ? 'work' : 'stand'; o.dir = h2(i, seed + 1) > 0.5 ? 1 : -1; }
      else if (mode === 'bow') { o.pose = 'kneel'; o.look = 'down'; o.dir = -1; }
      D.person(P, Math.round(x), FEET + 8 - back * 9, o);
      if (mode === 'march' && i % 4 === 1) D.creature(P, i % 8 === 1 ? 'ox' : 'sheep', Math.round(x) + 14, FEET + 12 - back * 8, { dir: 1, frame: t * 5 + i });
    }
  }

  const MUD = [0xf0d0a8, 0xd0a880, 0xa88064, 0x785a4c];
  const brickwork = (x, y, seed) => MUD[clamp(Math.floor(0.4 + vnoise(x / 11, y / 8, seed) * 1.5 + (y % 6 === 0 || (x + (Math.floor(y / 6) % 2) * 6) % 12 === 0 ? 0.8 : 0) + bayer(x, y) * 0.7), 0, 3)];
  // The house: on the left its one room with the front wall taken away, on the right the street front
  // with its door. The roof is flat, with jars and a reed shade on it. Row 0 is world row FEET - 112.
  const ROOM_H = 112;
  function paintHouse(k) {
    const W = HOUSE_W, H = ROOM_H + 14, L = k.layer(W, H), floor = ROOM_H - 8, PL = [0xf4c890, 0xd89c68, 0xac7450, 0x7c5040];
    for (let y = 30; y < floor; y++) for (let x = 8; x < 226; x++) L.put(x, y, PL[clamp(Math.floor(0.3 + vnoise(x / 17, y / 10, 711) * 1.6 + (y < 44 ? (44 - y) / 10 : 0) + (y > floor - 32 ? -0.9 : 0) + bayer(x, y) * 0.7), 0, 3)]);
    for (let y = floor; y < H; y++) for (let x = 0; x < 226; x++) L.put(x, y, [0xd0a074, 0xb4845c, 0x94684c][clamp(Math.floor(vnoise(x / 16, y / 3, 712) * 2.2 + bayer(x, y) * 0.7), 0, 2)]);
    for (let y = 20; y < 30; y++) for (let x = 0; x < 226; x++) L.put(x, y, y < 22 ? MUD[0] : y < 25 ? MUD[2] : x % 19 < 7 ? (x % 19 === 0 ? 0x9c7048 : 0x684430) : 0x3c2824); // the roof, its beams showing
    for (let y = 12; y < H - 10; y++) for (let x = 0; x < 9; x++) L.put(x, y, brickwork(x, y, 713)); // the cut end wall
    // the street front and its door
    for (let y = 12; y < H - 8; y++) for (let x = 226; x < W; x++) L.put(x, y, x > W - 12 ? 0x785a4c : y < 14 ? MUD[0] : brickwork(x, y, 714));
    const dx = DOOR - HOUSE;
    L.rect(dx - 16, 58, 36, ROOM_H - 58, (x) => (x < dx - 12 ? 0xb08458 : x > dx + 15 ? 0x6c4834 : 0x281a1c)); L.rect(dx - 19, 53, 42, 6, (x, y) => (y < 55 ? 0xc89c6c : 0x8c6444));
    L.rect(dx - 16, ROOM_H - 2, 36, 5, (x, y) => (y < ROOM_H ? 0xe4ccac : 0xa88c74)); // the sill
    L.rect(236, 34, 10, 8, 0x281a1c);
    // things in the room: a ladder to the roof, a shelf of jars, a niche, strings of onions, a rolled mat
    for (const x of [186, 200]) L.line(x + 6, 28, x, floor + 4, 0x7c5438); for (let y = 36; y < floor; y += 9) L.rect(188 + (floor - y) * 0.06, y, 13, 2, 0x9c7048);
    L.rect(96, 56, 66, 3, 0x7c5438); [0xb86c48, 0xe0c8a0, 0x8c5c44, 0xc88858, 0xd8b484].forEach((c, i) => { const x = 103 + i * 13; L.ellipse(x, 51, 5, 5, (xx) => (xx < x ? c : mixc(c, 0x302020, 0.3))); L.rect(x - 2, 44, 4, 3, c); });
    L.rect(52, 58, 16, 18, (x, y) => (y < 60 ? 0x7c5040 : 0x5c3c34)); L.ellipse(60, 73, 4, 2.4, 0xe0c8a0);
    for (const x of [80, 88, 172]) { L.line(x, 30, x, 40, 0x5c4434); for (let i = 0; i < 5; i++) L.ellipse(x + (i % 2 ? 2 : -2), 40 + i * 4, 3, 2.6, x === 88 ? 0x88945c : 0xd8c498); }
    // the hearth: a clay oven with its mouth glowing
    const hx = HEARTH - HOUSE; L.ellipse(hx, floor + 2, 22, 24, (x, y) => (y > floor + 2 ? null : x < hx - 6 ? PL[0] : x < hx + 10 ? PL[1] : PL[2])); L.ellipse(hx, floor + 2, 11, 12, (x, y) => (y > floor + 2 ? null : 0x2c1818));
    // on the roof
    for (const [x, r] of [[28, 6], [42, 5], [276, 5]]) { L.ellipse(x, 19 - r, r, r, (xx) => (xx < x ? 0xc08058 : 0x8c5844)); L.rect(x - 2, 17 - r * 2, 5, 3, 0xa86c4c); }
    for (const x of [108, 168]) L.rect(x, 0, 2, 20, 0x7c5438); L.rect(102, 0, 74, 4, (x, y) => ((x * 2 + y) % 5 < 2 ? 0x8c8450 : 0xc4ac70));
    return L;
  }

  // The gate of Rameses: two pylons leaning inward, banners on their masts, a king carved on each face.
  function paintGate(k) {
    const W = 300, H = 178, L = k.layer(W, H), S = [0xf4dcb4, 0xd8b88c, 0xb08c6c, 0x80645c];
    for (const x of [36, 92, 206, 262]) { L.rect(x, 0, 3, 60, 0x7c5438); for (let i = 0; i < 26; i++) L.rect(x + 3 + i * 0.3, 3 + i, 3 + Math.sin(i / 4) * 2, 1, i < 14 ? 0xc04c3c : 0xf0e4c8); }
    for (const [cx, side] of [[70, -1], [230, 1]]) for (let y = 20; y < H; y++) { const half = 56 + (y - 20) * 0.08; for (let d = -half; d <= half; d++) { const x = Math.round(cx + d), u = d / half; L.put(x, y, y < 30 ? (y < 23 ? 0xf8e8c8 : D.mod(x, 8) < 4 ? 0xc04c3c : 0x2c6c80) : Math.abs(d) > half - 3 ? S[u < 0 ? 0 : 3] : S[clamp(Math.floor(0.6 + u * 0.7 + vnoise(x / 22, y / 15, 715) * 1.1 + (y % 16 === 0 ? 0.6 : 0) + bayer(x, y) * 0.7), 0, 3)]); } }
    for (const [cx, dir] of [[70, 1], [230, -1]]) { const c = 0x94705c; const p = (dx, y, w, h) => L.rect(dir > 0 ? cx + dx : cx - dx - w, y, w, h, c); p(-12, 128, 8, 40); p(8, 128, 8, 40); p(-12, 106, 26, 24); p(-10, 78, 22, 28); p(-4, 62, 13, 15); p(-6, 50, 12, 13); p(10, 80, 24, 5); p(32, 52, 3, 40); }
    L.rect(124, 66, 52, H - 66, (x, y) => (y < 78 ? (y < 69 ? 0xf8e8c8 : D.mod(x, 8) < 4 ? 0x2c6c80 : 0xd8a850) : x < 130 || x > 169 ? S[2] : 0x241a20));
    L.ellipse(150, 73, 6, 4, 0xc04c3c); L.rect(130, 72, 14, 3, 0xf8e0a0); L.rect(156, 72, 14, 3, 0xf8e0a0); // a winged sun over the gate
    return L;
  }
  D.scene({
    id: 'passover',
    textArea: 'top',
    verses: {
      '12:1': 'Evening in Egypt, a thin new moon over a Hebrew house. The LORD speaks to Moses and Aaron.',
      '12:2': 'The father points to the moon: this month shall be the beginning of months.',
      '12:3': 'On the tenth day each household takes a lamb; the father leads it to his door.',
      '12:4': 'Too few for a whole lamb? He calls his neighbour to share.',
      '12:5': 'He kneels to look it over: without blemish, a male of the first year.',
      '12:6': 'The fourteenth day, at evening. He kneels by the lamb with the knife.',
      '12:7': 'He strikes the blood on the two side posts and the lintel of the door.',
      '12:8': 'Night. Inside, the family eats the lamb roast with fire, unleavened bread and bitter herbs.',
      '12:9': 'Roast with fire, not raw: the hearth burns bright.',
      '12:10': 'The father puts what remains into the fire.',
      '12:11': 'They stand to eat it in haste, loins girded, shoes on, staff in hand: the LORD’s passover.',
      '12:12': 'Midnight is coming: they kneel and look up.',
      '12:13': 'The blood on the door is a token: the light will pass over.',
      '12:14': 'A memorial for ever: they sit at a feast, smiling, in the daylight.',
      '12:15': 'Seven days of unleavened bread: she sweeps the leaven out of the house.',
      '12:16': 'On the first day and the seventh, a holy convocation: they stand with lifted hands.',
      '12:17': 'They bow: in this selfsame day I brought your armies out of Egypt.',
      '12:18': 'From the fourteenth day at even to the one and twentieth: he points to the sky.',
      '12:19': 'She searches the corners of the house with a lamp: no leaven shall be found.',
      '12:20': 'In all your habitations, unleavened bread: the flat loaves on the table.',
      '12:21': 'Dusk. Moses calls the elders of Israel together in the lane: kill the passover.',
      '12:22': 'The father dips the hyssop in the basin and strikes the lintel; none shall go out until morning.',
      '12:23': 'Night: the family sits inside the marked door, waiting.',
      '12:24': 'Moses: ye shall observe this thing for ever.',
      '12:25': 'When ye be come to the land the LORD will give you, ye shall keep this service.',
      '12:26': 'Inside, the little child asks: what mean ye by this service?',
      '12:27': 'It is the LORD’s passover. The people bow the head and worship.',
      '12:28': 'And they go away and do as the LORD commanded.',
      '12:29': 'Midnight. A cold light goes through the land of Egypt, and passes over the marked door.',
      '12:30': 'Red cries at Rameses: Pharaoh rises in the night with all his servants.',
      '12:31': 'He calls Moses and Aaron by night: rise up, get you forth.',
      '12:32': 'Take your flocks and your herds and be gone, and bless me also.',
      '12:33': 'The Egyptians come out, urging them to go in haste.',
      '12:34': 'The people pour out of the lanes with their kneading troughs bound on their shoulders.',
      '12:35': 'An Egyptian woman holds out silver and gold to them.',
      '12:36': 'Favour in their sight: they lend, and the people take.',
      '12:37': 'By moonlight they journey from Rameses toward Succoth: six hundred thousand on foot.',
      '12:38': 'A mixed multitude with them, and flocks and herds, very much cattle.',
      '12:39': 'At Succoth they bake unleavened cakes on the coals; there was no time to tarry.',
      '12:40': 'Four hundred and thirty years in Egypt: the stars stand over the camp.',
      '12:41': 'On the selfsame day all the hosts of the LORD go out.',
      '12:42': 'A night to be much observed: Moses looks up at the moon.',
      '12:43': 'Among the tents Moses and Aaron give the ordinance: no stranger shall eat thereof.',
      '12:44': 'A servant bought with money kneels, and may eat.',
      '12:45': 'A foreigner and a hired servant sit apart.',
      '12:46': 'In one house it is eaten; not a bone of it broken.',
      '12:47': 'All the congregation of Israel shall keep it.',
      '12:48': 'A stranger who will keep it kneels to be made one with them.',
      '12:49': 'One law for the homeborn and the stranger: he stands and smiles.',
      '12:50': 'Thus did all the children of Israel.',
      '12:51': 'Dawn: the LORD brings them out of the land of Egypt by their armies.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 112);
      const LANE = [0xd8c0a0, 0xbca080, 0x9c8066, 0x7c6452], SILVER = [0xf0e4d0, 0xdcc8ac, 0xbca488, 0x98806c, 0x786458];
      D.paintLand(ground, {
        top: 158, line: (x) => 182 + Math.sin(x / 52) * clamp((x - 900) / 80, 0, 1) * 8 + Math.sin(x / 23) * 1.5, seed: 701,
        cols: (x, y) => (x + (vnoise(x / 22, y / 8, 716) - 0.5) * 120 < 930 ? LANE : SILVER),
        marks: [['stone', 2, [0xf0e0c4, 0xb49c84, 0x705c50], (x) => x < 900], ['ripple', 3, [0xfcf4e4, 0, 0xa08870], (x) => x > 940], ['grass', 1.2, [0xb0b078, 0x888858, 0x5c6040]]],
        over: (x, y) => (x > 380 ? D.trail(x, y, 238 + Math.sin(x / 60) * 4, Math.min(11, 1 + (x - 380) / 5), [0xecdcc0, 0xd4bc9c], 717) : null),
      });
      const far = k.layer(760, 70); D.paintRange(far, { ridge: (x) => D.ridge(702, 60, 40, 70, 0.4)(x) + (x < 330 ? 14 : 0), cols: [0xd8c0b4, 0xb89ca0, 0x987c8c, 0x786078], foot: 0xd0b8a8, grain: 13, seed: 702 });
      const town = k.layer(440, 90); D.paintTown(town, { rise: (x) => 22 + 10 * Math.sin(x / 40), rows: 3, seed: 703, cols: MUD, haze: 0.25, hazeCol: 0xb89c94, lit: 0.3 });
      const neigh = k.layer(104, 84); D.paintHouse(neigh, 2, 83, { w: 80, h: 70, cols: MUD, brick: true, side: 16, windows: [[60, 16]], door: 16, doorH: 38, seed: 718 });
      const palms = [1.4, 1.1].map((size, i) => D.paintPlant(k, 'date', 719 + i, size));
      const tents = [[92, 46, 3], [70, 36, 3], [116, 52, 4], [64, 34, 3], [84, 42, 3]].map(([w, h, poles], i) => D.paintTent(k, { w, h, poles, cols: [[0x8c7868, 0x64544c, 0x443a3a], [0x7c5c50, 0x583e3c, 0x3c2a30]][i % 2], stripe: [0xc8b490, 0xb87c5c, 0x9c8c94][i % 3], shut: i === 3, open: [0.25, 0.75] }));
      return { ground, far, town, neigh, palms, house: paintHouse(k), gate: paintGate(k), tents, stars: D.makeStars(420, 900, 156), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), v = s.vt, sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), n === 37 ? 7 : 4));
      f.haze = 0.08;
      if (sky === 'day' || sky === 'dawn') { const [sx, sy] = s.track('sun', sky === 'dawn' ? [1300, 160] : [300, 40], 3); D.shine(f, sx - (sky === 'dawn' ? 900 : 0), sy); } else D.overcast(f);
      f.wash = 0.75;
      D.drawStars(f, t, A.stars, night * (n === 40 ? 1.6 : 1));
      // the new moon (12:1-2), the full moon of the fourteenth (12:6-13, 12:18, 12:37-42)
      if (n <= 2) D.moon(f, 430, 46, 0.22, 9);
      if (sky === 'night' || sky === 'moon' || n === 18) D.moon(f, 420, 40, 1, 10);

      f.layer(A.far, 0.3, { y: 122 });
      f.layer(A.town, 0.8, { x: 250, y: 192 - A.town.h });
      f.layer(A.ground, 1, { y: 158 });
      D.place(f, A.palms[0], 590, 206); D.place(f, A.palms[1], 960, 190);
      D.place(f, A.neigh, NEIGH + 40, FEET - 10);
      D.place(f, A.gate, GATE, FEET - 12, { flat: true });
      [[1070, 206], [1150, 200], [1235, 210], [1005, 198], [1310, 202]].forEach(([x, y], i) => D.place(f, A.tents[i], x, y));
      f.layer(A.house, 1, { x: HOUSE, y: FEET - ROOM_H });
      const P = f.at(1);

      // the blood on the posts and lintel (12:7 on), and on the neighbour's door (12:22 on)
      const blood = s.track('blood', n >= 7 && n <= 13 || n >= 22 && n <= 36 ? 1 : 0, 1.2);
      if (blood > 0.01) { const B = f.at(1, { reveal: blood }).as('blood'); const smear = (x0, y0, w, h) => B.rect(x0, y0, w, h, (x, y) => (vnoise(x / 2.5, y / 4, 720) > 0.34 ? (h2(x, y) < 0.3 ? 0xa82424 : 0x841418) : null)), top = FEET - ROOM_H + 53; smear(DOOR - 18, top, 40, 6); smear(DOOR - 17, top + 12, 5, 24); smear(DOOR + 15, top + 10, 5, 27); for (const x of [-9, 2, 12]) B.rect(DOOR + x, top + 6, 1, 3 + (x & 3), 0x841418); if (n >= 22) { smear(NEIGH + 3, FEET - 51, 16, 3); smear(NEIGH + 2, FEET - 44, 3, 16); smear(NEIGH + 16, FEET - 44, 3, 16); } }
      // the lamb (12:3-6)
      if (n >= 3 && n <= 5 || n === 6 && v < 3) D.creature(P, 'sheep', DOOR + 72, FEET + 2, { dir: -1, pose: n === 5 ? 'graze' : undefined, frame: t * 3 });
      if (n === 7 || n === 22) { P.ellipse(DOOR + 26, FEET - 1, 5, 2, PAL.stone[2]); P.rect(DOOR + 23, FEET - 2, 6, 1, 0x8a1a1a); }
      // the meal on the table, and the flat loaves (12:8-11, 12:14, 12:20, 12:23, 12:26)
      const meal = n >= 8 && n <= 13 || n === 14 || n === 20 || n === 23 || n === 26;
      if (meal) { P.rect(TABLE - 18, FEET - 9, 44, 3, (x, y) => (y === FEET - 9 ? 0xd8a870 : 0x8c5c40)); P.rect(TABLE - 15, FEET - 6, 3, 8, 0x7c5038); P.rect(TABLE + 20, FEET - 6, 3, 8, 0x7c5038); P.ellipse(TABLE + 3, FEET - 11, 9, 3, 0x8c5040); P.ellipse(TABLE + 3, FEET - 13, 7, 2.4, 0xb86c44); for (let i = 0; i < (n === 20 ? 6 : 3); i++) P.ellipse(TABLE - 10 + i * 6, FEET - 9, 2, 1, PAL.sand[0]); P.rect(TABLE + 14, FEET - 10, 3, 2, PAL.green[3]); }
      // the little child at the table (12:26), and the grandson at the feast (12:14)
      if (n === 26 || n === 14) { const C = P.as('child'); const cx = TABLE + 10, sk = D.PEOPLE.jochebed.skin; for (let dy = -7; dy <= -1; dy++) for (let dx = -1; dx <= 1; dx++) C.put(cx + dx, FEET + dy, dy < -4 ? sk[1] : 0x9ab8d8); C.put(cx, FEET - 8, 0x3a2620); C.put(cx + 2, FEET - 6, sk[1]); C.put(cx + 3, FEET - 7, sk[1]); }
      // the hearth fire; and the lamp in her hand (12:19)
      const fire = n >= 8 && n <= 13 || n >= 22 && n <= 28 ? 1 : n === 9 || n === 10 ? 1.4 : 0.4;
      if (n <= 29) { D.fire(P, t, HEARTH, FEET - 7, 7, 12, Math.min(1, fire)); f.light(HEARTH, FEET - 16, 84 + (n === 9 ? 30 : 0), 0.6 * fire, 1); }
      // a lamp hanging over the table at night
      if (night > 0.3 && n <= 29) { P.rect(TABLE + 4, FEET - 82, 1, 22, 0x5c4434); P.ellipse(TABLE + 4, FEET - 59, 6, 2.4, 0xc08850); D.fire(P, t + 4, TABLE + 4, FEET - 61, 2, 8); f.light(TABLE + 4, FEET - 46, 130, 0.75, 1); }
      // torches at the gate in the night of the sending out
      if (n >= 30 && n <= 33) for (const x of [GATE - 52, GATE + 110]) { P.rect(x, FEET - 26, 2, 28, PAL.wood[2]); D.fire(P, t + x, x, FEET - 26, 3, 14); f.light(x, FEET - 26, 96, 0.7, 1); }
      // leaven swept out (12:15)
      if (n === 15) for (let i = 0; i < 8; i++) P.put(DOOR + 24 + ((t * 10 + i * 5) % 30), FEET - 1 - (i % 2), PAL.sand[0]);

      // Egypt: lights at the gate; the multitude going out; the camp at Succoth
      if (n >= 29 && n <= 36) { for (const x of [GATE - 34, GATE + 34]) { D.fire(P, t + x, x, FEET - 22, 5, 18); f.light(x, FEET - 30, 110, 0.6, 1); } }
      if (n >= 34 && n <= 36) multitude(f, t, n === 34 ? 12 : 8, 420, 700, 703, 'march');
      if (n === 37 || n === 38 || n === 41) multitude(f, t, n === 38 ? 26 : 22, n === 41 ? 900 : 640, n === 41 ? 1320 : 1120, 704, 'march');
      if (n >= 39 && n <= 50 && n !== 41) {
        multitude(f, t, n === 47 || n === 50 ? 16 : 10, SUCCOTH - 160, SUCCOTH + 140, 705, n === 47 || n === 50 ? 'bow' : 'camp');
        for (const x of [SUCCOTH - 120, SUCCOTH + 110]) { D.fire(P, t + x, x, FEET + 14, 5, 17); f.light(x, FEET + 4, 92, 0.7, 1); for (const d of [-8, -4, 0, 4, 8]) P.rect(x + d - 1, FEET + 14 + (Math.abs(d) < 6 ? 2 : 0), 3, 2, PAL.stone[3]); }
        if (n === 39) for (let i = 0; i < 5; i++) P.ellipse(SUCCOTH - 120 + (i - 2) * 9, FEET + 19, 4, 1.6, PAL.cream);
      }
      if (n === 51) multitude(f, t, 30, 860, 1330, 706, 'march');

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET + 2, spread: n >= 30 ? 8 : 0, walk: () => (n === 28 || n === 51 ? { pace: 40, max: 5 } : {}) });

      // the voice (12:1), the convocation (12:16), the moon of the observance (12:42)
      if (n === 1 || n === 25) f.light(DOOR + 40, FEET - 40, 80, 0.5, 1);
      if (n === 27) f.light(DOOR + 30, FEET - 14, 50, 0.6, 1);
      if (n === 16 || n === 17) f.light(DOOR + 40, FEET - 20, 60, 0.4, 1);
      // the passing light at midnight (12:29), and over the marked door (12:13)
      A.pass = n === 29 ? clamp(v / 6, 0, 1) : -1;
      if (n === 13 || n === 29) f.light(DOOR, FEET - 40, 90, 0.7, 1);
      if (n === 19) { P.glow(HEARTH + 12, FEET - 12, [1, 0.66, 0.3], 0.7); f.light(HEARTH + 12, FEET - 12, 30, 0.6, 1); }
      A.red = s.track('red', n === 30 || n === 31 ? 1 : 0, 1.5);
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now;
      // the destroyer's light sweeping across the land at midnight
      if (A.pass >= 0) { const sx = -60 + A.pass * 600; for (let y = 0; y < 270; y += 1) for (let x = Math.max(0, Math.round(sx - 50)); x < Math.min(480, sx + 50); x++) { const g = (1 - Math.abs(x - sx) / 50) * 0.18; f.add(x, y, g * 0.8, g * 0.9, g); } }
      if (A.red > 0.01) for (let i = 0; i < 40; i++) { const k = (t * 0.3 + h2(i, 1)) % 1; f.add(f.sx(GATE - 100 + h2(i, 2) * 200, 1), FEET - 40 - k * 120, 0.4 * A.red * (1 - k), 0.06 * A.red * (1 - k), 0.06 * A.red * (1 - k)); }
    },
  });
})(globalThis.Diorama);
