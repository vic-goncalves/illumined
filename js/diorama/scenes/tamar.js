// Genesis 38. Judah leaves his brothers for Adullam in the lowland hills, marries the daughter of Shua,
// and has three sons. Er marries Tamar and dies; Onan dies; Judah sends Tamar home a widow to wait for
// Shelah, and does not give him to her. Years later Judah goes up to the sheep-shearing at Timnah;
// Tamar puts off her widow's clothes, veils herself and sits at the opening of Enaim, where the road
// forks between two springs. He takes her for a harlot and leaves his signet, cord and staff as a
// pledge; the kid he sends finds no one. Three months on she is with child, and he says: burn her. She
// sends the three things: whose are these? He knows them: she is more righteous than I. She bears
// twins, and the midwife ties a scarlet thread on the hand that came first.
// Its own: the fork in the road. Two springs and two roads, a veiled woman sitting where they part; and
// three small things, a seal, a cord and a staff, that change a judgement.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  // Tamar appears only here: her own look, in a widow's dark garments
  D.PEOPLE.tamar = { skin: [0xd09470, 0xb07454, 0x84523e], hair: [0x3e2620, 0x26181a], long: true, wear: 'tunic', cloth: [0x6a6070, 0x4e4658, 0x383242] };
  const placeOf = (n) => (n <= 11 || n >= 24 ? 'house' : 'fork');

  const SKIES = {
    day: { cols: [0x6c9cd0, 0x9cbcd8, 0xdce0d4, 0xf0ecd8, 0xf8f4e4], amb: [1.08, 1.04, 0.96] },
    grey: { cols: [0x707890, 0x9094a4, 0xb8b4b4, 0xccc4bc, 0xd8d0c4], amb: [0.92, 0.9, 0.9] },
    shear: { cols: [0x76a4d4, 0xa4c2dc, 0xe8e4d0, 0xf8ecd0, 0xfff4e0], amb: [1.1, 1.06, 0.96] },
    evening: { cols: [0x404c8e, 0x806c9a, 0xd8887a, 0xf0a46c, 0xfcc484], amb: [0.96, 0.8, 0.7] },
    dusk: { cols: [0x1e2452, 0x3a3060, 0x6a3a58, 0x9a4a4a, 0xb85e46], amb: [0.72, 0.58, 0.6] },
    dawn: { cols: [0x5a6aa6, 0x9c90b2, 0xeab4a4, 0xf8cca6, 0xffe2c0], amb: [0.96, 0.88, 0.84] },
  };
  const skyName = (n) => (n <= 6 ? 'day' : n <= 11 ? 'grey' : n <= 19 ? 'shear' : n <= 23 ? 'evening' : n <= 26 ? 'dusk' : 'dawn');

  // ================================================================ Judah's house in Adullam (38:1-11, 24-30)
  const FLOOR = 228, DOOR = 300;
  function paintHouse(k) {
    const far = k.layer(560, 60);
    D.paintRange(far, { ridge: D.ridge(561, 20, 14, 70, 0.4), cols: [0xb4c0a0, 0x98a888, 0x809070, 0x6a7a5e], foot: 0xccd4b8, strata: 5, grain: 24, seed: 561 });
    const land = k.layer(560, 120);
    D.paintLand(land, { top: 150, line: (x) => 160 + Math.sin(x / 50) * 4, seed: 562, cols: [0xc8c49c, 0xb4b088, 0x9c9a70, 0x84845c, 0x6c6c4c], marks: [['grass', 20, [0xc8c890, 0x949860, 0x5c6040]], ['stone', 6, [0xf0e8d4, 0xc0b49c, 0x847864]]] });
    const house = k.layer(300, 120);
    D.paintHouse(house, 20, 118, { w: 240, h: 92, side: 24, cols: [0xe8d8bc, 0xd4c0a0, 0xb49c80, 0x8a7460], door: 122, doorH: 30, windows: [[40, 26], [190, 26]] });
    const oaks = [0, 1].map((i) => D.paintPlant(k, 'oak', 563 + i, 1.3 + i * 0.3, [0x9aac70, 0x6e8a50, 0x4e6a40, 0x364e32, 0x24382a]));
    return { far, land, house, oaks };
  }
  const HOUSE_START = { judah: 200, wife: 330, hirah: 150, er: 360, onan: 380, shelah: 400, tamar: 430, mid: 340 };
  function houseCast(n, v) {
    const at = {};
    const add = (key, person, x, y, o) => (at[key] = Object.assign({ person, x, y, dir: 1, scale: 3 }, o));
    if (n <= 11) {
      add('judah', 'jabal', n === 1 ? 80 : 210, FLOOR + 8, { hand: n === 2 ? [8, -14] : n === 8 ? [8, -14] : n === 11 ? [9, -12] : null, hold: n === 1 ? 'staff' : undefined });
      if (n === 1) add('hirah', 'son2', 130, FLOOR + 2, { dir: -1, hand: [7, -14], cloth: [0xa8b890, 0x84966e, 0x5e6e50] });
      if (n >= 2) add('wife', 'daughter', 280, FLOOR + 2, { dir: -1, smile: n === 2, look: n >= 7 ? 'down' : 'ahead', cloth: [0xc8a8d0, 0xa086ac, 0x78628a] });
      if (n >= 3 && n !== 7) add('er', 'son', n === 6 ? 330 : 320, FLOOR + 14, { dir: -1, pose: n === 7 ? 'lie' : 'stand' });
      if (n >= 4 && n !== 10) add('onan', 'son2', 352, FLOOR + 4, { dir: -1, look: n >= 8 && n <= 9 ? 'down' : 'ahead' });
      if (n >= 5) add('shelah', 'jubal', 384, FLOOR + 16, { dir: -1 });
      if (n === 6 || (n >= 8 && n <= 11)) add('tamar', 'tamar', n === 11 ? 440 : 412, FLOOR + 8, { dir: n === 11 ? 1 : -1, look: n >= 7 ? 'down' : 'ahead', hold: n === 11 ? 'staff' : undefined });
      if (n === 7) { add('tamar', 'tamar', 412, FLOOR + 8, { dir: -1, look: 'down', hand: [2, -20] }); }
      if (n >= 8 && at.er) delete at.er;
      if (n >= 10 && at.onan) delete at.onan;
    } else {
      // Tamar brought out (38:24-25), the twins (38:27-30)
      add('judah', 'jabal', 220, FLOOR + 8, { old: true, hand: n === 24 ? [9, -16] : n === 26 ? [6, -10] : null, look: n === 26 ? 'down' : 'ahead', pose: n === 26 ? 'kneel' : 'stand' });
      if (n <= 26) add('tamar', 'tamar', n === 24 ? DOOR + 30 : 360, FLOOR + 6, { dir: -1, look: n === 26 ? 'ahead' : 'down', hand: n === 25 ? [8, -12] : null });
      if (n === 24 || n === 25) { add('hirah', 'son2', DOOR + 60, FLOOR + 14, { dir: -1, cloth: [0xa8b890, 0x84966e, 0x5e6e50] }); }
      if (n >= 27) { add('tamar', 'tamar', 330, FLOOR + 6, { dir: -1, pose: 'sit', look: 'down', smile: n >= 29 }); add('mid', 'daughter2', 380, FLOOR + 12, { dir: -1, old: true, pose: 'kneel', hand: n === 28 ? [8, -8] : n === 29 ? [6, -14] : null, cloth: [0xd8ccb4, 0xb8a890, 0x8a7c68] }); }
    }
    return at;
  }
  function house(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, n >= 24 && n <= 26 ? 440 : 380, n >= 24 && n <= 26 ? 130 : 30, { r: 11, halo: 70 });
    const H = A.house;
    f.layer(H.far, 0.3, { x: -40, y: 110 });
    f.layer(H.land, 1, { x: -40, y: 150 });
    D.place(f, H.oaks[0], 40, 200); D.place(f, H.oaks[1], 520, 196);
    D.place(f, H.house, DOOR, FLOOR - 4, { flat: true });
    const P = f.at(1);
    // the lamp in the window that goes out when a son dies (38:7, 38:10)
    const lamp = s.track('lamp', n === 7 || n === 10 ? 0 : 1, 2);
    P.glow(DOOR - 108, FLOOR - 86, [1, 0.76, 0.36], Math.max(0.05, lamp)); if (lamp > 0.05) f.light(DOOR - 108, FLOOR - 84, 30, lamp * 0.4, 1);
    // a grave mound beside the house for each son (38:7, 38:10), and for Judah's wife (38:12)
    if (n >= 8 && n <= 11) { P.ellipse(460, FLOOR + 30, 22, 5, 0x6a5440); P.ellipse(460, FLOOR + 28, 18, 3, 0x8a7258); }
    if (n === 11) { P.ellipse(500, FLOOR + 36, 22, 5, 0x6a5440); P.ellipse(500, FLOOR + 34, 18, 3, 0x8a7258); }
    // the fire made ready (38:24): a pile of wood by the door, unlit; put away when she is spared
    const pyre = s.track('pyre', n === 24 || n === 25 ? 1 : 0, 2);
    if (pyre > 0.01) { const W = f.at(1, { reveal: pyre }).as('wood'); for (let i = 0; i < 8; i++) W.line(DOOR + 60 + (i % 4) * 6, FLOOR + 30 - (i >> 2) * 4, DOOR + 90 - (i % 3) * 5, FLOOR + 24 - (i >> 2) * 4, PAL.wood[(i % 2) + 1], 2); }
    const at = D.drawCast(f, s, A.houseMem, houseCast(n, v), HOUSE_START, { walk: () => ({ pace: 40, max: 4 }), wind: 0.5 });
    // the three pledges, held out to Judah (38:25-26)
    if ((n === 25 || n === 26) && at.tamar) pledges(P, Math.round(at.tamar.x) - 34, at.tamar.y - 32, t);
    // the twins: the scarlet thread on the first hand (38:28-30)
    if (n >= 28 && at.tamar) {
      const B = D.scaled(P.as('twins'), Math.round(at.tamar.x) - 14, at.tamar.y - 30, 3), x = Math.round(at.tamar.x) - 14, y = at.tamar.y - 30;
      for (const [oy, who] of [[0, 'zarah'], [3, 'pharez']]) for (let dx = 0; dx < 5; dx++) for (let dy = 0; dy < 2; dy++) B.put(x + dx, y + oy + dy, dy === 0 ? PAL.cream : PAL.sand[0]);
      B.put(x - 1, y, 0xc88a64); B.put(x - 1, y + 1, 0xd8202a); // the hand with the scarlet thread
      if (n >= 29) B.put(x - 1, y + 3, 0xc88a64);
    }
    A.where = 'house';
  }
  // the signet on its cord, the bracelets, and the staff (38:18, 38:25)
  function pledges(P, x, y, t) {
    const Q = P.as('pledges');
    for (let i = 0; i < 6; i++) Q.put(x + i, y + Math.round(Math.sin(i) * 1), 0xb83a2a);
    Q.ellipse(x + 7, y + 2, 2.5, 2.5, 0x2a2a3a); Q.glow(x + 7, y + 1, [1, 0.84, 0.4], 0.9 + 0.1 * Math.sin(t * 3));
    for (let j = 0; j < 22; j++) Q.put(x + 12 + Math.floor(j / 11), y - 10 + j, PAL.wood[2]);
    Q.put(x + 13, y - 11, PAL.wood[1]); Q.put(x + 14, y - 12, PAL.wood[1]);
  }

  // ================================================================ the fork at Enaim (38:12-23)
  const FORK = [240, 170];
  function paintFork(k) {
    const far = k.layer(560, 60);
    D.paintRange(far, { ridge: D.ridge(571, 24, 16, 80, 0.4), cols: [0xc0c4a8, 0xa4ac90, 0x8c967a, 0x768266], foot: 0xd8dcc4, grain: 26, seed: 571 });
    const land = k.layer(560, 130);
    // two roads parting from the near ground, and the two springs in the fork
    D.paintLand(land, { top: 140, line: 146, seed: 572, swell: 0.6, cols: [0xd0c89c, 0xbcb484, 0xa4a06c, 0x8c8a58, 0x747448],
      marks: [['grass', 18, [0xd0cc90, 0x9c9a60, 0x5c5c40]], ['stone', 6, [0xf0e8d4, 0xc0b49c, 0x847864]]],
      over: (x, y) => {
        const u = (y - 146) / 124, left = FORK[0] + 40 - (1 - u) * 260 * (1 - u), right = FORK[0] + 40 + (1 - u) * 240 * (1 - u), w = 3 + u * 22;
        if (y > FORK[1] + 34 && Math.abs(x - (FORK[0] + 40)) < w) return bayer(x, y) < 0.5 ? 0xe8dcbc : 0xdcceaa;
        if (y <= FORK[1] + 34 && (Math.abs(x - left) < w || Math.abs(x - right) < w)) return bayer(x, y) < 0.5 ? 0xe8dcbc : 0xdcceaa;
        for (const [sx, sy] of [[FORK[0] - 30, FORK[1] + 20], [FORK[0] + 110, FORK[1] + 16]]) { const r = ((x - sx) / 16) ** 2 + ((y - sy) / 5) ** 2; if (r < 1) return r > 0.6 ? 0x8a9a7a : (x + y) % 5 === 0 ? 0xc8e4e8 : 0x6a9aa8; }
        return null;
      } });
    const terebinth = D.paintPlant(k, 'oak', 573, 1.2, [0xa8b880, 0x7c9458, 0x5a7444, 0x3e5436, 0x2a3a2a]);
    return { far, land, terebinth };
  }
  const FORK_START = { judah: -20, hirah: -40, tamar: FORK[0] + 40 };
  function forkCast(n, v) {
    const at = {};
    const add = (key, person, x, y, o) => (at[key] = Object.assign({ person, x, y, dir: 1, scale: 3 }, o));
    // Tamar: putting off her widow's garments and veiling herself (38:14), sitting at the fork (38:14-19)
    if (n >= 14 && n <= 19) add('tamar', 'tamar', FORK[0] + 40, FORK[1] + 40, { dir: -1, pose: n === 14 && v < 3 ? 'stand' : 'sit', look: 'down', hand: n === 18 ? [8, -12] : null });
    if (n === 19) at.tamar = Object.assign(at.tamar, { pose: 'stand', dir: 1, x: FORK[0] + 140 });
    // Judah with his friend Hirah, going up to the shearing (38:12-13, 15-18)
    if (n === 12 || n === 13) { add('judah', 'jabal', n === 12 ? 120 : 200, 250, { hold: 'staff', look: 'ahead' }); add('hirah', 'son2', n === 12 ? 90 : 168, 240, { cloth: [0xa8b890, 0x84966e, 0x5e6e50] }); }
    if (n >= 15 && n <= 18) add('judah', 'jabal', FORK[0] - 20, FORK[1] + 52, { hold: n <= 17 ? 'staff' : undefined, look: n === 15 ? 'ahead' : 'down', hand: n === 16 ? [8, -12] : n === 17 ? [7, -16] : n === 18 ? [9, -10] : null });
    // Hirah with the kid, finding no one (38:20-23)
    if (n >= 20 && n <= 22) add('hirah', 'son2', n === 20 ? 150 : FORK[0] + 10, FORK[1] + 44, { cloth: [0xa8b890, 0x84966e, 0x5e6e50], hand: n === 21 ? [7, -14] : null, look: n === 22 ? 'down' : 'ahead' });
    if (n === 21) add('man', 'cainan', FORK[0] + 90, FORK[1] + 34, { dir: -1, hand: [6, -12] });
    if (n === 23) { add('judah', 'jabal', 200, 250, { hand: [6, -14], look: 'down' }); add('hirah', 'son2', 240, 244, { cloth: [0xa8b890, 0x84966e, 0x5e6e50], dir: -1 }); }
    return at;
  }
  function fork(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, n >= 20 ? 440 : 360, n >= 20 ? 110 : 26, { r: 11, halo: 70 });
    const F = A.fork;
    f.layer(F.far, 0.3, { x: -40, y: 96 });
    f.layer(F.land, 1, { x: -40, y: 140 });
    D.place(f, F.terebinth, FORK[0] + 70, FORK[1] + 14);
    const P = f.at(1);
    // the shearers' flock up the road toward Timnah (38:12-13)
    for (let i = 0; i < 10; i++) D.creature(P, 'sheep', 380 + (i % 5) * 16, 152 + (i >> 1) % 3 * 4, { dir: -1, pose: 'graze' });
    // the kid Judah sends (38:17, 38:20)
    if (n === 17 || n === 20 || n === 21 || n === 22) { const kx = n === 17 ? FORK[0] - 60 : FORK[0] - 20 + (n === 20 ? -60 : 0); D.creature(P, 'calf', kx, FORK[1] + 48, { dir: 1, frame: 0 }); }
    const at = D.drawCast(f, s, A.forkMem, forkCast(n, v), FORK_START, { walk: () => ({ pace: 40, max: 4 }), wind: 0.6 });
    // her veil (38:14-19)
    const veil = s.track('forkVeil', n >= 14 && n <= 18 ? 1 : 0, n === 14 ? 3 : 1.5);
    if (veil > 0.01 && at.tamar) {
      const x = Math.round(at.tamar.x), y = at.tamar.y, sit = n !== 19 && !(n === 14 && v < 3), V = D.scaled(f.at(1, { reveal: veil }).as('tamar'), x, y, 3);
      const top = sit ? -21 : -30, bottom = sit ? -6 : -10;
      for (let dy = top; dy <= bottom; dy++) for (let dx = -5; dx <= 3; dx++) { if (Math.abs(dx + 1) > 3 + (dy - top) * 0.15) continue; V.put(x - dx, y + dy, dx === -5 || dx === 3 ? 0x5a3a3a : (dx + dy) % 6 === 0 ? 0xc89a6a : 0xa8704e); }
    }
    // the pledges given (38:18), and in her hands as she goes (38:19)
    if ((n === 18 || n === 19) && at.tamar) pledges(P, Math.round(at.tamar.x) - 30, at.tamar.y - (n === 18 ? 24 : 32), t);
  }

  D.scene({
    id: 'tamar',
    textArea: 'top',
    verses: {
      '38:1': 'Judah goes down from his brothers to Adullam in the lowland hills, and turns in to Hirah his friend.',
      '38:2': 'There he sees the daughter of a Canaanite named Shua, and takes her to wife.',
      '38:3': 'She bears a son, Er.',
      '38:4': 'She bears another, Onan.',
      '38:5': 'And another, Shelah, born at Chezib.',
      '38:6': 'Judah takes a wife for Er his firstborn: Tamar.',
      '38:7': 'Er is wicked in the sight of the LORD, and the LORD slays him. The lamp in the window goes out.',
      '38:8': 'Judah tells Onan: go in to your brother’s wife and raise up seed for your brother.',
      '38:9': 'Onan knows the seed would not be his, and spills it on the ground rather than give his brother seed.',
      '38:10': 'What he does displeases the LORD, and he slays him also.',
      '38:11': 'Judah says to Tamar: stay a widow in your father’s house until Shelah is grown. She goes, with her staff, for he fears Shelah too may die.',
      '38:12': 'Years pass; Judah’s wife dies. When he is comforted he goes up with Hirah to his sheep-shearers at Timnah.',
      '38:13': 'Tamar is told: your father-in-law is going up to Timnah to shear his sheep.',
      '38:14': 'She puts off her widow’s garments, covers herself with a veil, and sits at the opening of Enaim, where the road forks; for Shelah was grown, and not given to her.',
      '38:15': 'Judah sees her and takes her for a harlot, for her face is covered.',
      '38:16': 'He turns aside to her by the way: let me come in to you, not knowing she is his daughter-in-law. What will you give me?',
      '38:17': 'I will send you a kid from the flock. Give me a pledge till you send it.',
      '38:18': 'What pledge? Your signet, your cord and the staff in your hand. He gives them, and she conceives by him.',
      '38:19': 'She rises and goes away, takes off her veil, and puts on her widow’s garments again.',
      '38:20': 'Evening. Judah sends the kid by his friend to get back the pledge, but he cannot find her.',
      '38:21': 'He asks the men of the place: where is the woman who sat by the way at Enaim? There was none here.',
      '38:22': 'He comes back: I did not find her.',
      '38:23': 'Judah says: let her keep them, lest we be shamed. I sent the kid, and you did not find her.',
      '38:24': 'Three months later Judah is told: Tamar has played the harlot and is with child. Bring her out, and let her be burnt.',
      '38:25': 'As she is brought out she sends to him: by the man whose these are am I with child. Whose are the signet, the cord and the staff?',
      '38:26': 'Judah knows them, and kneels: she is more righteous than I, because I did not give her Shelah my son.',
      '38:27': 'Dawn. When her time comes, there are twins in her womb.',
      '38:28': 'One puts out a hand, and the midwife ties a scarlet thread on it: this came out first.',
      '38:29': 'He draws back his hand, and his brother comes out first: Pharez, a breach.',
      '38:30': 'Afterward his brother comes out, the scarlet thread on his hand: Zarah.',
    },

    setup(k) {
      return { house: paintHouse(k), houseMem: {}, fork: paintFork(k), forkMem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyName(n), where === 'house' ? 150 : 140, 3);
      f.haze = 0.09; f.wash = 0.65;
      if (where === 'house') house(f, s, A, t, v, n); else fork(f, s, A, t, v, n);
    },
  });
})(globalThis.Diorama);
