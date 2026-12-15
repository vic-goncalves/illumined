// Genesis 19. One road from evening to the next morning and on into the mountains: Sodom's gate and
// the street where Lot lives, the plain outside, little Zoar, and a cave high in the mountain. The night
// is lit by the torches of the crowd at Lot's door, and by the light the angels strike them blind with.
// At dawn the angels take the family by the hand; the sun rises on Zoar; then fire and brimstone fall in
// a sky gone red, and the wife who looks back stands as a pillar of white salt on the road. In the
// morning Abraham looks down on the smoke from a rock above the plain. The cave is told with a lamp, a
// wine jar, a man asleep, and at last two children: nothing more.
// Its own: a street like a canyon, walls on every side and torches at the bottom of it. Only when the
// family gets out does the frame open, and then the sky itself is what comes down.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const WORLD_W = 1720;
  const HORIZON = 164;
  const FEET = 230;
  const GATE = 110, HOUSE = 300, WALL_END = 470, PILLAR = 640, ZOAR = 1060, CAVE = 1380;

  const SKIES = {
    evening: { cols: [0x3a4a7a, 0x7a6a8a, 0xd0907a, 0xf0b07a, 0xf8c890], amb: [0.98, 0.84, 0.74] },
    night: { cols: [0x060818, 0x0c1028, 0x141c3c, 0x1e284a, 0x283252], amb: [0.36, 0.38, 0.56] },
    predawn: { cols: [0x1a2040, 0x34385a, 0x58566e, 0x7a7078, 0x948480], amb: [0.6, 0.6, 0.68] },
    dawn: { cols: [0x4a5a8a, 0x8a8aa8, 0xd8a0a0, 0xf4c0a0, 0xfcdcb8], amb: [0.9, 0.82, 0.8] },
    sunrise: { cols: [0x6a88b8, 0xa8b4c8, 0xf0d0a8, 0xffe0a0, 0xfff0c8], amb: [1.04, 0.96, 0.86] },
    fire: { cols: [0x200a10, 0x4a1418, 0x8a2a1c, 0xc8501c, 0xf08a30], amb: [0.9, 0.5, 0.36] },
    smoke: { cols: [0x3a3030, 0x5a4a44, 0x7a645a, 0x9a8070, 0xb09480], amb: [0.78, 0.7, 0.64] },
    morning: { cols: [0x7090b8, 0xa8b4c4, 0xd8ccb8, 0xe8d8b8, 0xf0e2c4], amb: [1.0, 0.96, 0.9] },
    cave: { cols: [0x080a1e, 0x101430, 0x1a2244, 0x262e52, 0x30385a], amb: [0.4, 0.42, 0.6] },
    day: { cols: [0x6a8cc0, 0x98b0cc, 0xd0d4cc, 0xe8e0c8, 0xf4ead4], amb: [1.06, 1.02, 0.94] },
    after: { cols: [0x5a80b8, 0x98a8c0, 0xe0c8a8, 0xf4d8a8, 0xfce4b8], amb: [1.04, 0.94, 0.82] },
    gold: { cols: [0x3a4c88, 0x8a7c98, 0xe0a07a, 0xf4bc80, 0xfcd49c], amb: [1.0, 0.84, 0.7] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n <= 3 ? 'evening' : n <= 14 ? 'night' : n <= 16 ? 'predawn' : n <= 22 ? 'dawn' : n === 23 ? 'sunrise' : n <= 25 ? 'fire' : n <= 28 ? 'smoke' : n <= 30 ? 'morning' : n === 34 ? 'morning' : n <= 35 ? 'cave' : n === 36 ? 'day' : n === 37 ? 'after' : 'gold');
  const SUN = { evening: [60, 170], night: [60, 300], predawn: [700, 300], dawn: [720, 200], sunrise: [700, 120], fire: [700, 300], smoke: [700, 300], morning: [560, 60], cave: [500, 300], day: [460, 40], after: [300, 90], gold: [80, 170] };
  const CAM = (n) => (n <= 2 ? 0 : n <= 16 ? 130 : n === 17 ? 400 : n <= 22 ? 560 : n === 23 ? 830 : n <= 25 ? 120 : n === 26 ? 420 : n <= 28 ? 100 : n === 29 ? 830 : 1150);

  const START = { lot: GATE + 20, a1: GATE - 40, a2: GATE - 24, wife: HOUSE + 10, d1: HOUSE + 24, d2: HOUSE + 36, sl1: 400, sl2: 416, abraham: 60 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    const lot = { x: GATE + 20, dir: -1 };
    if (n === 1) Object.assign(lot, v < 2 ? { pose: 'sit', dir: -1 } : { pose: 'kneel', look: 'down' });
    else if (n === 2) Object.assign(lot, { hand: [7, -14] });
    else if (n === 3) Object.assign(lot, { x: HOUSE + 6, dir: -1, hand: [6, -12] });
    else if (n <= 5) Object.assign(lot, { x: HOUSE + 30, dir: -1, look: n === 5 ? 'up' : 'ahead' });
    else if (n <= 9) Object.assign(lot, { x: HOUSE - 8, dir: -1, hand: n === 7 || n === 8 ? [7, -14] : n === 9 ? [6, -8] : null, look: n === 9 ? 'up' : 'ahead' });
    else if (n <= 13) Object.assign(lot, { x: HOUSE + 22, dir: n === 12 ? 1 : -1, look: n === 13 ? 'down' : 'ahead' });
    else if (n === 14) Object.assign(lot, { x: 410, dir: 1, hand: [7, -16] });
    else if (n === 15) Object.assign(lot, { x: HOUSE + 24, dir: -1, look: 'down' });
    else if (n === 16) Object.assign(lot, { x: WALL_END + 40, dir: 1, hand: [-3, -10] });
    else if (n === 17) Object.assign(lot, { x: 560, dir: 1 });
    else if (n <= 21) Object.assign(lot, { x: 620, dir: -1, pose: n === 18 || n === 19 ? 'kneel' : 'stand', hand: n === 20 ? [7, -12] : null, look: n === 19 ? 'down' : 'up' });
    else if (n === 22) Object.assign(lot, { x: 760, dir: 1 });
    else if (n <= 29) Object.assign(lot, { x: ZOAR - 30, dir: 1, look: n === 29 ? 'up' : 'ahead' });
    else if (n === 30) Object.assign(lot, { x: CAVE - 20, dir: 1 });
    else if (n <= 35) Object.assign(lot, n === 33 || n === 35 ? { x: CAVE + 8, pose: 'lie', dir: 1 } : { x: CAVE - 2, pose: 'sit', dir: 1, old: true, look: 'down' });
    else Object.assign(lot, { x: CAVE - 24, dir: 1, old: true, look: 'down' });
    at.lot = lot;

    // the two angels
    if (n <= 17 || (n >= 18 && n <= 22)) {
      if (n <= 2) { at.a1 = { person: 'angel', x: GATE - 40, dir: 1 }; at.a2 = { person: 'angel2', x: GATE - 24, dir: 1 }; }
      else if (n <= 15) {
        const strike = n === 10 || n === 11;
        at.a1 = { person: 'angel', x: HOUSE + 44, dir: -1, pose: n === 11 ? 'raise' : 'stand', hand: n === 10 ? [8, -14] : n === 12 || n === 13 ? [6, -16] : null };
        at.a2 = { person: 'angel2', x: HOUSE + 60, dir: -1, hand: strike ? [8, -12] : n === 15 ? [7, -14] : null };
      } else if (n <= 17) { at.a1 = { person: 'angel', x: n === 16 ? WALL_END + 56 : 580, dir: 1, hand: [-4, -10] }; at.a2 = { person: 'angel2', x: n === 16 ? WALL_END + 24 : 540, dir: n === 17 ? -1 : 1, hand: n === 17 ? [8, -16] : [-4, -10] }; }
      else at.a2 = { person: 'angel2', x: 650, dir: -1, pose: n === 21 ? 'raise' : 'stand', hand: n === 22 ? [8, -10] : null };
    }
    // Lot's wife and daughters: in the house (4-15), led out by the hand (16), on the road (17-22)
    if (n >= 4 && n <= 15 && n !== 14) {
      at.wife = { person: 'lotwife', x: HOUSE + 34, dir: -1, look: n === 9 ? 'up' : 'ahead' };
      at.d1 = { person: 'daughter', x: HOUSE + 50, dir: -1 }; at.d2 = { person: 'daughter2', x: HOUSE + 64, dir: -1 };
      if (n >= 6 && n <= 9) { delete at.d1; delete at.d2; at.wife.x = HOUSE + 40; } // inside, behind the shut door
      if (n === 15) { at.wife.x = HOUSE + 40; at.d1.x = HOUSE + 54; at.d2.x = HOUSE + 66; }
    }
    if (n >= 16 && n <= 22) {
      const road = n === 16 ? WALL_END + 10 : n === 17 ? 546 : 600;
      at.d1 = { person: 'daughter', x: n === 22 ? 744 : road - 18, dir: 1 }; at.d2 = { person: 'daughter2', x: n === 22 ? 730 : road - 32, dir: 1 };
      at.wife = { person: 'lotwife', x: n === 16 ? WALL_END - 8 : n === 22 ? 680 : road - 50, dir: 1 }; // she lingers at the back
    }
    if (n >= 23 && n <= 25) at.wife = { person: 'lotwife', x: PILLAR, dir: n === 25 ? -1 : 1, look: 'ahead' };
    if (n >= 29 && n <= 30) { at.d1 = { person: 'daughter', x: n === 30 ? CAVE - 40 : ZOAR - 12, dir: 1 }; at.d2 = { person: 'daughter2', x: n === 30 ? CAVE - 54 : ZOAR + 2, dir: -1 }; }
    if (n >= 23 && n <= 28) { at.d1 = { person: 'daughter', x: ZOAR - 12, dir: -1, look: 'down' }; at.d2 = { person: 'daughter2', x: ZOAR + 2, dir: -1, look: 'down' }; }
    if (n >= 31) {
      // the two sisters at the mouth of the cave
      const near = n === 31 || n === 32 || n === 34;
      at.d1 = { person: 'daughter', x: near ? CAVE - 40 : CAVE - 30, dir: near ? 1 : -1, pose: n === 33 ? 'sit' : 'stand', look: 'down', hand: n === 32 ? [6, -10] : null };
      at.d2 = { person: 'daughter2', x: near ? CAVE - 26 : CAVE - 52, dir: -1, pose: n === 35 ? 'sit' : 'stand', look: n === 34 ? 'down' : 'ahead' };
      if (n === 33) at.d1.x = CAVE - 6;
      if (n === 35) at.d2.x = CAVE - 6;
      if (n >= 36) { at.d1 = { person: 'daughter', x: CAVE - 52, dir: 1, hand: n === 36 ? [2, -10] : [3, -15], hold: n >= 37 ? 'baby' : null, smile: n >= 37 }; at.d2 = { person: 'daughter2', x: CAVE - 70, dir: 1, hand: n === 38 ? [3, -15] : [2, -10], hold: n === 38 ? 'baby' : null, smile: n === 38 }; }
    }
    // the sons-in-law, who laugh it off (19:14)
    if (n === 14) { at.sl1 = { person: 'son', x: 430, dir: -1, smile: true, hand: [6, -12] }; at.sl2 = { person: 'son2', x: 446, dir: -1, smile: true }; }
    return at;
  }

  // The men of the city, every one of them, around the house (19:4-11).
  function drawCrowd(f, s, t, n, mob) {
    if (mob <= 0.01) return;
    const P = f.at(1, { reveal: mob });
    const looks = ['son', 'son2', 'lamech', 'jabal', 'tubalcain', 'cainan', 'jared', 'ham', 'nahor', 'haran', 'egyptian', 'sodomking', 'enos', 'methuselah'];
    for (let i = 0; i < looks.length; i++) {
      const row = i % 3, base = HOUSE - 160 + i * 15 + row * 5;
      const press = n === 9 ? 18 : n >= 5 && n <= 8 ? 8 : 0;
      const blind = n === 11;
      // blinded, they grope about and wander, unable to find the door
      const x = Math.round(base + press * (1 - Math.abs(i - 9) / 10) + (blind ? Math.sin(t * 0.7 + i * 1.9) * 10 : Math.sin(t * 0.5 + i) * 1.5));
      const opts = { who: looks[i], figure: 'crowd', dir: blind ? (Math.sin(t * 0.7 + i * 1.9 + 0.4) > 0 ? 1 : -1) : 1, frame: t * 3 + i, pose: blind && Math.cos(t * 0.7 + i * 1.9) > 0.2 ? 'walk' : 'stand', look: blind ? 'ahead' : n === 5 || n === 9 ? 'up' : 'ahead', hand: blind ? [7, -14] : (n === 5 || n === 9) && i % 3 === 0 ? [6, -18] : null };
      D.person(P, x, FEET + 2 + row * 7, opts);
      // torches: a stick and a flame, fallen dark when they are struck blind
      if (i % 3 === 1 && !blind) {
        const hx = x + 3, hy = FEET + 2 + row * 7 - 24;
        P.line(hx, hy, hx, hy + 9, PAL.wood[3]);
        D.fire(P, t + i * 3, hx, hy, 2, 9, 1);
        f.light(hx, hy - 2, 62, 0.5 * mob, 1);
      }
    }
  }

  const BRICK = [0xe8c098, 0xc89870, 0xa0704e, 0x6c4a3c];
  function paintCity(k) {
    const back = k.layer(WALL_END - 20, 190);
    D.paintTown(back, { rise: (x) => 78 + 22 * Math.sin(x / 60), rows: 6, seed: 191, cols: BRICK, haze: 0.2, hazeCol: 0xc09888, lit: 0.12, x1: WALL_END - 44 });
    // the street front: the gate and its tower, Lot's house, the far wall
    const front = k.layer(WALL_END + 24, 138), base = front.h - 1;
    const wall = (x0, w, h, side) => {
      for (let y = base - h; y <= base; y++) for (let x = 0; x < w; x++) { const n = vnoise((x0 + x) / 7, y / 4, 194), j = (y % 5 === 4 || (x + (Math.floor(y / 5) % 2) * 5) % 10 === 9); let tone = 0.35 + n * 1.1 + (y - base + h) / h * 0.5 + (j ? 0.8 : 0) + (x > w - side ? 1.4 : 0); if (y - base + h < 2) tone = 0; front.put(x0 + x, y, BRICK[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, 3)]); }
      for (let x = 0; x < w; x += 10) front.rect(x0 + x, base - h - 5, 6, 5, (xx, y) => (y === base - h - 5 ? BRICK[0] : BRICK[1]));
    };
    const arch = (cx, w, h, c) => { for (let y = 0; y < h; y++) { const half = y < h - w / 2 ? w / 2 : Math.sqrt(Math.max(0, (w / 2) ** 2 - (y - h + w / 2) ** 2)); for (let d = -half - 3; d <= half + 3; d++) front.put(cx + d, base - y, Math.abs(d) > half ? BRICK[0] : c(d, y)); } };
    wall(GATE - 84, 58, 124, 12); wall(GATE - 26, 84, 84, 0); wall(GATE + 58, 36, 112, 10);
    arch(GATE + 12, 34, 56, () => 0x1c1418);
    front.rect(GATE - 18, base - 7, 14, 3, PAL.stone[1]); front.rect(GATE - 16, base - 4, 3, 5, PAL.stone[3]); front.rect(GATE - 8, base - 4, 3, 5, PAL.stone[3]); // the bench Lot sits on
    // Lot's house: two storeys, an outside stair, a balcony on beams
    const X = HOUSE - 50;
    wall(X, 124, 92, 22);
    front.rect(X + 8, base - 56, 96, 4, PAL.wood[2]); for (let x = X + 10; x < X + 104; x += 8) front.rect(x, base - 52, 3, 4, PAL.wood[3]);
    for (let x = X + 8; x < X + 104; x += 4) front.rect(x, base - 66, 1, 10, PAL.wood[1]); front.rect(X + 8, base - 67, 96, 2, PAL.wood[0]);
    for (const x of [X + 22, X + 78]) front.rect(x, base - 82, 9, 12, (xx, y) => (xx === x || y === base - 82 ? PAL.wood[1] : 0x2a1c1c));
    front.rect(HOUSE - 11, base - 36, 24, 36, PAL.wood[0]); front.rect(HOUSE - 8, base - 33, 18, 34, (x, y) => ((y - base) % 14 === 0 ? PAL.wood[3] : (x - HOUSE) % 4 === 0 ? PAL.wood[3] : PAL.wood[2])); front.put(HOUSE + 6, base - 14, PAL.honey[2]);
    front.rect(HOUSE + 22, base - 34, 14, 12, PAL.wood[1]); front.rect(HOUSE + 24, base - 32, 10, 9, 0x2a1c1c); // the window
    wall(X + 124, 46, 66, 0); wall(WALL_END - 50, 56, 104, 14);
    for (const [x, c] of [[GATE + 78, 0xa84c3c], [X + 128, 0x4c6c88]]) for (let j = 0; j < 9; j++) for (let i = 0; i < 34; i++) front.put(x + i + j * 0.5, base - 46 + j, (i >> 2) % 2 ? c : PAL.cream); // awnings
    return { back, front };
  }

  // the mountain above Zoar, filling the frame, and the cave mouth in its side
  const MX = 1120, FACE = [0xe0b090, 0xb88468, 0x8c5c50, 0x603e42];
  function paintMountain(k) {
    const L = k.layer(600, 232);
    D.paintRange(L, { ridge: (x) => 234 - 228 * clamp(x / 290, 0, 1) ** 0.75 + D.ridge(195, 10, 22, 30, 0.8)(x) * 0.5, cols: FACE, strata: 17, grain: 24, seed: 195 });
    const cx = CAVE - MX + 8, base = L.h - 1;
    for (let y = 0; y < 66; y++) { const half = 54 * Math.sqrt(1 - (y / 66) ** 2) * (1 + (vnoise(y / 6, 3, 6) - 0.5) * 0.24); for (let d = -half - 5; d <= half + 5; d++) { const rim = Math.abs(d) > half; L.put(cx + d, base - y, rim ? FACE[d < 0 ? 0 : 3] : mixc(0x120c14, 0x583e3e, clamp((Math.abs(d) / half) ** 3 + (y / 66) ** 5 + (vnoise(d / 8, y / 5, 8) - 0.5) * 0.3, 0, 1))); } }
    return L;
  }
  D.scene({
    id: 'sodom',
    textArea: 'top',
    verses: {
      '19:1': 'Evening at the gate of Sodom. Lot sits there; two strangers come, and he rises and bows to the ground.',
      '19:2': 'He reaches out to them: come in and rest the night. They mean to stay in the street.',
      '19:3': 'He presses them, and they turn in at his door.',
      '19:4': 'Night. Torches gather in the street: the men of the city, old and young, surround the house.',
      '19:5': 'They shout up at the house, arms raised, demanding the two guests.',
      '19:6': 'Lot goes out to them and shuts the door behind him.',
      '19:7': 'He holds out his hand to them, pleading.',
      '19:8': 'He pleads again, standing alone before them at his door.',
      '19:9': 'They press in on him, shouting, and surge toward the door.',
      '19:10': 'The door opens: the angels reach out and pull Lot inside.',
      '19:11': 'A blinding light at the door; the torches go dark, and the men grope about, unable to find it.',
      '19:12': 'Inside the angels turn to Lot: who else is yours in this city?',
      '19:13': 'They tell him the city will be destroyed.',
      '19:14': 'Lot hurries to his sons-in-law in the street; they smile at him as if he were joking.',
      '19:15': 'Grey before dawn. The angels urge Lot, his wife and two daughters to go.',
      '19:16': 'He lingers; the angels take them by the hand and lead them out beyond the wall.',
      '19:17': 'On the road one angel turns back: run for your life; do not look behind you.',
      '19:18': 'Lot sinks to his knees.',
      '19:19': 'He bows his head: he cannot reach the mountains.',
      '19:20': 'He points ahead to a little town: let him flee there.',
      '19:21': 'The angel raises his hand and grants it.',
      '19:22': 'The angel waves them on, and they hurry down the road toward Zoar.',
      '19:23': 'The sun rises as Lot reaches Zoar; far back on the road his wife walks on alone.',
      '19:24': 'The sky turns red: fire and brimstone fall on Sodom.',
      '19:25': 'The city is overthrown in flame; Lot’s wife stops on the road and turns.',
      '19:26': 'She looks back, and stands there a pillar of salt.',
      '19:27': 'Morning. Abraham stands on a rock high above the plain, where he stood before the LORD.',
      '19:28': 'Smoke goes up from the whole land like the smoke of a furnace.',
      '19:29': 'In Zoar a light rests on Lot and his daughters: God remembered Abraham.',
      '19:30': 'Lot and his daughters climb up into the mountain, to a cave.',
      '19:31': 'Night. The two sisters stand close together at the cave mouth, whispering.',
      '19:32': 'The elder holds a jar of wine.',
      '19:33': 'Inside, by a low lamp, Lot lies drunk and asleep; the elder sits beside him.',
      '19:34': 'Morning at the cave. The sisters talk again.',
      '19:35': 'Night again; the younger sits by him as he sleeps.',
      '19:36': 'Months pass. Both sisters stand in the sun, hands on their bellies.',
      '19:37': 'The elder holds her son, Moab.',
      '19:38': 'The younger holds hers, Ben-ammi.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 110);
      const PAVE = [0xd8bc98, 0xbc9c7c, 0x9c7c64, 0x7c6050], GREEN = [0xccd89c, 0xa4b870, 0x7c9850, 0x5c7c40, 0x445e34], DRY = [0xecd8b0, 0xd4b88c, 0xb8986c, 0x98784f];
      const land = (x) => (x < WALL_END + 40 ? 190 : 182 + Math.sin(x / 60) * 4 + Math.sin(x / 22) - 8 * Math.exp(-(((x - ZOAR) / 70) ** 2)));
      D.paintLand(ground, {
        top: 160, line: land, seed: 191,
        cols: (x, y) => { const e = x + (vnoise(x / 26, y / 9, 8) - 0.5) * 90 + (bayer(x, y) - 0.5) * 40; return x < WALL_END + 4 ? PAVE : e < 620 ? DRY : e < 960 ? GREEN : DRY; },
        marks: [['grass', 8, [0xc0cc80, 0x8ca458, 0x4c6838], (x) => x > 600 && x < 980], ['stone', 2, [0xf4e8d0, 0xbca88c, 0x7c6c5c], (x) => x > WALL_END + 20]],
        over: (x, y, p) => {
          if (x < WALL_END + 4 + (y - 214) * 0.8 + (vnoise(x / 9, y / 4, 11) - 0.5) * 40) { const r = Math.floor(Math.log(y - 180) * 6), w = 8 + (y - 190) * 0.22, j = (x + r * 13) % w; return j < 1 || Math.floor(Math.log(y - 179) * 6) !== r ? 0x6c5448 : h2(Math.floor((x + r * 13) / w), r) > 0.7 ? (bayer(x, y) < 0.5 ? 0xc8a888 : 0xb08c70) : null; } // paving
          return D.trail(x, y, 236 + Math.sin(x / 57) * 4, 8, [0xf0dcb8, 0xdcc498], 9); // the road
        },
      });
      const far = k.layer(1100, 90); D.paintRange(far, { ridge: (x) => D.ridge(192, 62, 46, 80, 0.5)(x), cols: [0xd4bcb8, 0xb49ca4, 0x948090, 0x74687c], foot: 0xd8c4b4, strata: 10, grain: 17, seed: 192 });
      const city = paintCity(k);
      const zoar = k.layer(150, 58); D.paintTown(zoar, { rise: (x) => 18 * Math.sin((x / 150) * Math.PI), rows: 3, seed: 197, cols: [0xf8e4c0, 0xdcc098, 0xb49470, 0x80685a], haze: 0.2 });
      const mountain = paintMountain(k);
      const ledge = k.layer(230, 76); // the rock Abraham stands on (19:27-28), in the foreground
      D.paintRange(ledge, { ridge: (x) => 6 + (x / 230) ** 3 * 60 + vnoise(x / 9, 1, 198) * 5, cols: [0xd8c8b4, 0x9c8c84, 0x685c60, 0x40383e], grain: 12, strata: 14, seed: 198 });
      return { ground, far, ...city, zoar, mountain, ledge, stars: D.makeStars(260, 900, 170), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), n === 26 ? 5 : 6));
      f.haze = sky === 'fire' ? 0.16 : 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 3);
      f.wash = 0.6;
      if (night < 0.45 && sky !== 'smoke' && sky !== 'fire') D.shine(f, sx, sy); else D.overcast(f);
      D.drawStars(f, t, A.stars, night * (sky === 'cave' || sky === 'night' ? 1 : 0.5));

      f.layer(A.far, 0.4, { y: 112 });
      f.layer(A.ground, 1, { y: 160 });
      // the city: whole until the fire, then burnt (19:24 on)
      const burnt = s.track('burnt', n >= 25 ? 1 : 0, 4);
      const ruin = burnt > 0.01 ? [1 - burnt * 0.62, 1 - burnt * 0.68, 1 - burnt * 0.66] : null;
      f.layer(A.back, 0.94, { y: FEET - A.back.h - 22 + Math.round(burnt * 46), tint: ruin, clipBottom: FEET - 6 });
      f.layer(A.front, 1, { y: FEET - 6 - A.front.h + Math.round(burnt * 12), tint: ruin, clipBottom: FEET - 6 });
      D.place(f, A.zoar, ZOAR + 26, 206);
      f.layer(A.mountain, 1, { x: MX, y: 0 });
      const P = f.at(1);
      // lamplight: in Lot's window at night, and in the cave (19:31-35)
      if (n >= 3 && n <= 13) { for (let y = 0; y < 9; y++) for (let x = 0; x < 10; x++) if (x !== 5) P.glow(HOUSE + 24 + x, FEET - 39 + y, [1, 0.7, 0.35], 0.7); f.light(HOUSE + 29, FEET - 34, 50, 0.5, 1); }
      const lamp = s.track('lamp', n === 31 || n === 32 || n === 33 || n === 35 ? 1 : 0, 2);
      if (lamp > 0.01) { P.ellipse(CAVE + 20, FEET - 1, 4, 1.8, PAL.terra[2]); D.fire(P, t, CAVE + 23, FEET - 2, 1, 7, lamp); f.light(CAVE + 20, FEET - 6, 84, lamp * 0.85, 1); }
      // the wine jar (19:32-35)
      if (n >= 32 && n <= 35) { P.ellipse(CAVE + 34, FEET - 4, 5, 6, PAL.terra[2]); P.ellipse(CAVE + 33, FEET - 5, 2.5, 4, PAL.terra[1]); P.rect(CAVE + 32, FEET - 13, 5, 4, PAL.terra[3]); }

      // the angels carry a faint light of their own through the night
      const halo = s.track('halo', n >= 3 && n <= 16 ? 1 : 0, 2);
      if (halo > 0.01) for (const key of ['a1', 'a2']) if (A.mem[key] !== undefined) f.light(A.mem[key], FEET - 14, 20, halo * 0.5, 1);
      drawCrowd(f, s, t, n, s.track('mob', n >= 4 && n <= 11 ? 1 : 0, n === 11 ? 4 : 1.6));
      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET + 4, spread: n >= 4 && n <= 13 ? 0 : 6, walk: (k) => (n === 16 || n === 22 ? { pace: 70, max: 5 } : n === 23 ? { pace: 26, max: 8 } : {}) });

      // the pillar of salt where she stood (19:26)
      const salt = s.track('salt', n >= 26 ? 1 : 0, 3);
      if (salt > 0.01) { const S = f.at(1, { reveal: salt }).as('pillar'); for (let y = 0; y < 32; y++) { const w = y < 4 ? 7 - y * 0.5 : y > 27 ? 2 : y > 21 ? 3 : 4 + Math.sin(y * 0.9); for (let x = -w; x <= w; x++) S.put(PILLAR + x, FEET + 4 - y, x > w - 2 ? 0xffffff : x < -w + 2 ? 0xb4b4c0 : vnoise(x / 2, y / 3, 3) > 0.6 ? 0xf4f0ec : 0xd8d8dc); } }
      // blinding light at the door (19:11), and the light on Lot in Zoar (19:29)
      const flash = n === 11 ? Math.max(0, 1 - s.vt / 3) : 0;
      if (flash > 0.01) f.light(HOUSE + 10, FEET - 14, 120, flash * 2, 1);
      const grace = s.track('grace', n === 29 ? 1 : 0, 2);
      if (grace > 0.01) f.light(ZOAR - 20, FEET - 16, 60, grace * 0.7, 1);
      // the fire on the cities (19:24-25)
      A.fire = s.track('fire', n === 24 || n === 25 ? 1 : n >= 26 && n <= 28 ? 0.35 : 0, 2);
      if (A.fire > 0.01) for (let i = 0; i < 6; i++) { const fx = 40 + i * 80, fy = FEET - 30 - (i % 3) * 26; f.light(fx, fy, 90, A.fire * (0.7 + 0.3 * Math.sin(t * 5 + i)), 1); if (n === 24 || n === 25) D.fire(P, t + i * 5, fx, fy, 14 + (i % 2) * 6, 44 + (i % 3) * 14, A.fire); }

      // Abraham on his rock above the plain (19:27-28), close to us in the foreground
      const abe = s.track('abe', n === 27 || n === 28 ? 1 : 0, 2);
      if (abe > 0.01) {
        f.layer(A.ledge, 1.25, { x: f.camX * 1.25 - 10, y: 270 - 68, reveal: abe });
        D.person(f.at(1.25, { reveal: abe }), f.camX * 1.25 + 92, 270 - 54, { who: 'abram', old: true, dir: 1, look: n === 28 ? 'ahead' : 'down', hand: n === 28 ? [7, -16] : null, blink: (t % 4.6) < 0.12 });
      }
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // brimstone and fire out of heaven
      if (A.fire > 0.05) {
        const rain = n === 24 || n === 25 ? 1 : 0;
        if (rain) D.particles(t, 0.02, 1.4, (i, age, k) => {
          const x = f.sx(h2(i, 1) * WALL_END + 10, 1) - age * 40, y = -10 + age * 190;
          if (y > FEET) return;
          f.add(x, y, 0.9 * (1 - k), 0.45 * (1 - k), 0.1); f.add(x + 1, y - 2, 0.5, 0.2, 0.05); f.add(x + 2, y - 4, 0.3, 0.1, 0.02);
        });
        D.particles(t, 0.4, 7, (i, age, k) => f.puff(f.sx(20 + h2(i, 3) * 440, 1) + age * 4, FEET - 30 - age * 18, 6 + k * 14, A.fire * 0.6 * (1 - k), k < 0.2 && rain ? 0xa84a20 : 0x3a2a2a));
      }
      // the smoke of the country going up like a furnace (19:28)
      if (n === 28) D.particles(t, 0.25, 9, (i, age, k) => f.puff(f.sx(h2(i, 5) * 700, 1) + age * 3, FEET - 20 - age * 16, 10 + k * 20, 0.5 * (1 - k), 0x4a3e3e));
      // torch smoke
      if (n >= 4 && n <= 10) D.particles(t, 0.3, 3, (i, age, k) => f.puff(f.sx(HOUSE - 130 + (i % 5) * 48, 1) + age * 2, FEET - 24 - age * 8, 1.5 + k * 3, 0.4 * (1 - k), 0x3a3434));
    },
  });
})(globalThis.Diorama);
