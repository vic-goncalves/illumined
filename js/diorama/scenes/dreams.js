// Genesis 40. Pharaoh's chief butler and chief baker are put in the round-house where Joseph is bound,
// and he serves them. One night each dreams; in the morning they are downcast: no one can interpret.
// Joseph: do not interpretations belong to God? On the dark curved wall the butler's dream grows in
// light: a vine of three branches budding, blossoming, the grapes pressed into Pharaoh's cup. Three days,
// and you will be restored: remember me. Then the baker's: three white baskets on his head, birds eating
// from the top one. Three days, and Pharaoh will lift your head from you. On the third day, Pharaoh's
// birthday, the butler holds out the cup again on the lamplit terrace, and far out on the desert's edge
// a bare tree has birds over it. The butler forgets Joseph.
// Its own: dreams on a prison wall. Close in a dark cell, the curved brick is the screen where a vine and
// three baskets grow out of light; then one feast on a terrace over the night river.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n >= 20 && n <= 22 ? 'terrace' : 'cell');

  const SKIES = {
    cell: { cols: [0xb8d0e4, 0xd0dce4, 0xe8e8e0, 0xf4eee0, 0xfaf4e8], amb: [0.92, 0.88, 0.82] },
    night: { cols: [0x070a1e, 0x0e1434, 0x182048, 0x222c56, 0x2c3660], amb: [0.48, 0.48, 0.64] },
  };
  const FLOOR = 236, WALL = [120, 360, 60, 190];

  function paintCell(k) {
    const L = k.layer(480, 270);
    // a limewashed cell, the plaster cracked and stained, a barred window onto the prison court
    for (let x = 0; x < 480; x++) for (let y = 0; y < 270; y++) {
      const n = vnoise(x / 30, y / 22, 601) * 0.7 + bayer(x, y) * 0.4 + y / 500;
      let c = [0xe8dcc4, 0xd8c8a8, 0xc4b08c][clamp(Math.floor(n * 1.6), 0, 2)];
      if (Math.abs(Math.sin(x / 13 + vnoise(x / 40, y / 40, 602) * 4)) < 0.02 && y > 40) c = 0xa08a6c; // cracks
      if (y < 24) c = y % 6 === 0 ? 0x6a4c34 : 0x8a6a4a; // the beams of the roof
      if (y >= FLOOR) c = (x * 3 + y) % 9 === 0 ? 0x8a7458 : 0xa48a6a;
      if (y > FLOOR - 26 && y < FLOOR && (x < 110 || x > 380)) c = y === FLOOR - 26 ? 0xf0e6d0 : 0xb8a080; // the benches
      L.put(x, y, c);
    }
    // the window: daylight through bars
    for (let y = 50; y < 104; y++) for (let x = 20; x < 64; x++) { if (x < 23 || x > 60 || y < 53 || y > 100) { L.put(x, y, 0x8a7458); continue; } if ((x - 24) % 9 < 2) L.put(x, y, 0x4a3a2c); }
    for (let i = 0; i < 60; i++) L.line(120 + h2(i, 1) * 240, FLOOR + 6 + h2(i, 2) * 26, 126 + h2(i, 1) * 240, FLOOR + 4 + h2(i, 2) * 26, 0xc8b070, 1);
    return L;
  }
  // the butler's dream (40:9-11), drawn half size and shown twice size: a vine of three branches,
  // budding, blossoming, ripening; then the cup
  function vine(P, t, stage) {
    const V = D.scaled(P.as('vision'), 240, 210, 2), g = (x, y, c) => V.glow(x, y, c, 1);
    for (let j = 0; j < 20; j++) { g(240 + Math.round(Math.sin(j / 4) * 1.5), 210 - j, [0.5, 0.7, 0.3]); g(241 + Math.round(Math.sin(j / 4) * 1.5), 210 - j, [0.6, 0.8, 0.4]); }
    [[-1, 0], [0, 1], [1, 2]].forEach(([dir, b]) => {
      if (stage < 1) return;
      for (let j = 0; j < 22; j++) {
        const x = 240 + Math.round(dir * j * 1.1 + Math.sin(j / 4 + b) * 1.5), y = 190 - Math.round(j * (0.9 - Math.abs(dir) * 0.4));
        g(x, y, [0.55, 0.75, 0.35]);
        if (stage >= 2 && j % 5 === 3) { g(x + 1, y - 1, [0.5, 0.9, 0.4]); g(x + 2, y - 1, [0.4, 0.8, 0.3]); g(x + 1, y - 2, [0.5, 0.9, 0.4]); }
        if (stage >= 3 && j % 7 === 5) { g(x - 1, y + 1, [1, 1, 0.95]); g(x, y + 1, [1, 0.96, 0.9]); }
        if (stage >= 4 && j === 16) for (let a = 0; a < 5; a++) for (let c = 0; c < 3 - (a >> 1); c++) g(x - 1 + c + (a % 2 ? 0 : 0), y + 1 + a, a % 2 ? [0.6, 0.3, 0.7] : [0.8, 0.5, 0.9]);
      }
    });
    if (stage >= 5) for (let dy = 0; dy < 6; dy++) for (let dx = -3 + (dy >> 1); dx <= 3 - (dy >> 1); dx++) g(240 + dx, 160 + dy + (dy > 3 ? 1 : 0), dy === 0 ? [1, 0.94, 0.6] : [1, 0.8, 0.3]);
  }
  // the baker's dream (40:16-17): three white baskets stacked, birds at the top one
  function baskets(P, t, k, birds) {
    const V = D.scaled(P.as('vision'), 240, 210, 2), g = (x, y, c) => V.glow(x, y, c, 1);
    for (let b = 0; b < 3; b++) { const y = 206 - b * 9; for (let dy = 0; dy < 7; dy++) for (let dx = -8 + (dy >> 1); dx <= 8 - (dy >> 1); dx++) g(240 + dx, y - dy, (dx + dy) % 3 === 0 ? [0.8, 0.76, 0.66] : [1, 0.98, 0.92]); }
    for (let i = 0; i < 6; i++) g(236 + i * 2 - 3, 180, [0.9, 0.6, 0.3]);
    if (birds > 0.01) for (let i = 0; i < 4; i++) { const a = t * 1.5 + i * 1.6, x = 240 + Math.round(Math.cos(a) * 30), y = 120 + Math.round(Math.sin(a * 1.3) * 10); D.bird(P.as('bird'), x, y, { frame: t * 6 + i, color: 0x2a1c18 }); }
  }
  const START = { joseph: 330, butler: 140, baker: 190, guard: 470 };
  function cast(n, v) {
    const at = {};
    const add = (key, person, x, y, o) => (at[key] = Object.assign({ person, x, y, dir: 1, scale: 4 }, o));
    const butler = { cloth: [0xf4ecd8, 0x6a8ab8, 0x3a4a7a] }, baker = { cloth: [0xf4ecd8, 0xc89a50, 0x8a6430] };
    if (n === 1 || n === 2) { add('butler', 'egyptian', n === 1 ? 120 : 160, FLOOR + 10, Object.assign({ look: 'down' }, butler)); add('baker', 'jubal', n === 1 ? 200 : 240, FLOOR + 2, Object.assign({ look: 'down' }, baker)); add('guard', 'egyptian', 340, FLOOR + 6, { dir: -1, cloth: [0xf0e8d4, 0xb84a3a, 0x7a2e26], hold: 'staff', hand: n === 2 ? [8, -14] : null }); }
    else if (n >= 3) {
      add('butler', 'egyptian', 70, FLOOR + 12, Object.assign({ pose: n === 5 ? 'lie' : n === 13 ? 'stand' : 'sit', look: n === 6 || n === 7 ? 'down' : n >= 9 && n <= 11 ? 'up' : 'ahead', hand: n === 9 || n === 10 || n === 11 ? [8, -12] : n === 14 ? null : null, smile: n === 13 || n === 21 }, butler));
      add('baker', 'jubal', 420, FLOOR + 10, Object.assign({ dir: -1, pose: n === 5 ? 'lie' : 'sit', look: n === 6 || n === 7 || n === 19 ? 'down' : n >= 16 && n <= 17 ? 'up' : 'ahead', hand: n === 16 || n === 17 ? [7, -14] : null }, baker));
      add('joseph', 'son2', n === 3 || n === 4 ? 330 : n >= 16 && n <= 19 ? 330 : 150, FLOOR + 4, { cloth: [0xd8ccb0, 0xb8aa8c, 0x8a7c64], dir: n >= 16 && n <= 19 ? 1 : n === 3 || n === 4 ? -1 : -1, hand: n === 8 ? [5, -22] : n === 7 ? [7, -14] : n === 12 || n === 13 ? [8, -14] : n === 14 || n === 15 ? [3, -16] : n === 18 ? [8, -12] : null, look: n === 15 ? 'down' : n === 19 ? 'down' : 'ahead', hold: n === 4 ? 'fire' : undefined, pose: n === 5 ? 'sit' : 'stand' });
      if (n === 23) { delete at.butler; delete at.baker; Object.assign(at.joseph, { x: 200, pose: 'sit', look: 'up', hand: null, dir: 1 }); }
    }
    return at;
  }
  function cell(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    f.layer(A.cell, 1);
    const P = f.at(1, { shadow: false });
    // the high slot's light, and the lamp Joseph keeps
    f.light(60, 120, 200, 0.4, 1);
    // the dreams, growing on the wall (40:9-11, 40:16-17)
    const vineK = s.track('vine', n >= 9 && n <= 14 ? 1 : 0, 2), vineStage = n === 9 ? 0 : n === 10 ? Math.min(4, 1 + Math.floor(s.vt / 1.5)) : n >= 11 && n <= 14 ? 5 : 0;
    if (vineK > 0.01) { vine(f.at(1, { reveal: vineK, shadow: false }), t, vineStage); f.light(240, 130, 130, vineK * 0.4, 1); }
    const bask = s.track('baskets', n >= 16 && n <= 19 ? 1 : 0, 2);
    if (bask > 0.01) { baskets(f.at(1, { reveal: bask, shadow: false }), t, bask, n >= 17 ? 1 : 0); f.light(240, 140, 120, bask * 0.35, 1); }
    // the three days told (40:12, 40:18): three small lights on the wall
    if (n === 12 || n === 13 || n === 18 || n === 19) for (let i = 0; i < 3; i++) P.glow(210 + i * 30, 110, n >= 18 ? [0.9, 0.5, 0.4] : [1, 0.9, 0.6], 1);
    D.drawCast(f, s, A.cellMem, cast(n, v), START, { walk: () => ({ pace: 40, max: 4 }), wind: 0 });
    A.where = 'cell'; A.n = n;
  }

  // ================================================================ Pharaoh's terrace (40:20-22)
  const TER = 214;
  function paintTerrace(k) {
    const L = k.layer(480, 270);
    // the river far below in the night, the desert hills beyond it
    D.paintRange(L, { ridge: (x) => 140 + Math.sin(x / 60) * 6 + vnoise(x / 30, 1, 611) * 8, cols: [0x5a5070, 0x4a4260, 0x3a3450, 0x2c2840], foot: 0x3a3450, grain: 30, seed: 611 });
    for (let x = 0; x < 480; x++) for (let y = 160; y < 176; y++) L.put(x, y, (x + y * 5) % 23 === 0 ? 0x8a9ac8 : 0x1c2440);
    // the terrace floor and its parapet, a canopy on lotus columns
    for (let x = 0; x < 480; x++) for (let y = 176; y < 270; y++) L.put(x, y, y < 184 ? (y === 176 ? 0xf0e4cc : 0xc8b898) : (Math.floor(x / 24) + Math.floor((y - 184) / 12)) % 2 ? 0xa89478 : 0xb8a488);
    for (const cx of [60, 420]) for (let y = 20; y < 186; y++) { const w = y < 30 ? 7 : 5; for (let d = -w; d <= w; d++) L.put(cx + d, y, y < 30 ? (d < 0 ? 0x3a8a5a : 0x5aaa6a) : (y - 30) % 20 < 2 ? 0xc84a3a : d < -2 ? 0xc8c0b0 : 0xf0e8dc); }
    for (let x = 50; x < 430; x++) for (let y = 10; y < 22; y++) L.put(x, y, (Math.floor(x / 8) + Math.floor(y / 4)) % 2 ? 0xd8b048 : 0x2a4a8a);
    return L;
  }
  function terrace(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    D.drawStars(f, t, A.stars, 1);
    f.layer(A.ter, 1);
    const P = f.at(1);
    // lamps along the parapet for the birthday feast (40:20)
    for (let i = 0; i < 6; i++) { const x = 90 + i * 60; P.ellipse(x, 174, 4, 2, PAL.terra[2]); D.fire(P.as('lamps'), t + i, x + 2, 172, 1, 6, 1); f.light(x, 168, 70, 0.55, 1); }
    // the bare tree far out on the desert's edge, birds over it (40:22)
    const tree = s.track('tree', n === 22 ? 1 : 0, 3);
    if (tree > 0.01) { const T = f.at(1, { reveal: tree }); T.line(380, 150, 380, 128, 0x1a1418, 1); T.line(380, 134, 372, 126, 0x1a1418, 1); T.line(380, 138, 388, 128, 0x1a1418, 1); for (let i = 0; i < 4; i++) D.bird(T, 380 + Math.round(Math.cos(t + i * 1.6) * 12), 118 + Math.round(Math.sin(t * 1.3 + i) * 4), { frame: t * 5 + i, color: 0x0c0a10 }); }
    const at = {
      pharaoh: { person: 'pharaoh', x: 150, dir: 1, scale: 3, y: TER + 20, pose: 'sit', hand: n === 21 ? [9, -14] : n === 20 ? [6, -20] : null },
      butler: { person: 'egyptian', cloth: [0xf4ecd8, 0x6a8ab8, 0x3a4a7a], x: n === 20 ? 300 : 210, dir: -1, scale: 3, y: TER + 26, pose: n === 20 ? 'kneel' : 'stand', hand: n === 21 ? [9, -16] : null, smile: n >= 21 },
      s1: { person: 'egyptwoman', x: 330, dir: -1, scale: 3, y: TER + 10, pose: 'sit' },
      s2: { person: 'egyptian', x: 380, dir: -1, scale: 3, y: TER + 30, pose: 'sit', look: n === 22 ? 'ahead' : 'down' },
    };
    D.drawCast(f, s, A.terMem, at, { pharaoh: 150, butler: 300, s1: 330, s2: 380 }, { walk: () => ({ pace: 40, max: 3 }), wind: 0.3 });
    // the cup, back in Pharaoh's hand (40:21)
    if (n === 21) { const C = P.as('cup'); for (let dy = 0; dy < 5; dy++) for (let dx = -2 + (dy >> 1); dx <= 2 - (dy >> 1); dx++) C.glow(180 + dx, TER - 22 + dy, [1, 0.84, 0.4], 1); }
    A.where = 'terrace';
  }

  D.scene({
    id: 'dreams',
    textArea: 'top',
    verses: {
      '40:1': 'In the round-house. Pharaoh’s chief butler and chief baker have offended their lord, the king of Egypt.',
      '40:2': 'Pharaoh is angry with them; a guard brings them in.',
      '40:3': 'They are put in the prison where Joseph is bound.',
      '40:4': 'The captain of the guard puts them in Joseph’s charge; he serves them, carrying the lamp, for a season.',
      '40:5': 'One night both of them dream, each his own dream with its own meaning.',
      '40:6': 'In the morning Joseph comes in and sees them downcast.',
      '40:7': 'Why are your faces so sad today?',
      '40:8': 'We dreamed, and there is no one to interpret. Joseph lifts his hand: do not interpretations belong to God? Tell me.',
      '40:9': 'The butler tells his: in my dream a vine was before me. It grows in light on the dark wall.',
      '40:10': 'In the vine were three branches; it budded, blossomed, and the clusters ripened into grapes.',
      '40:11': 'Pharaoh’s cup was in my hand; I pressed the grapes into it and gave it into Pharaoh’s hand.',
      '40:12': 'Joseph: the three branches are three days.',
      '40:13': 'Within three days Pharaoh will lift up your head and restore you, and you will hand him his cup as before.',
      '40:14': 'Joseph lays his hand on his heart: only remember me when it is well with you, and speak of me to Pharaoh.',
      '40:15': 'I was stolen from the land of the Hebrews, and here too I have done nothing to deserve the dungeon.',
      '40:16': 'The baker sees the interpretation is good: I too dreamed: three white baskets were on my head.',
      '40:17': 'In the top one were all kinds of baked things for Pharaoh, and the birds ate them out of the basket.',
      '40:18': 'Joseph turns to him: the three baskets are three days.',
      '40:19': 'He looks down: within three days Pharaoh will lift up your head from you and hang you on a tree, and the birds will eat your flesh.',
      '40:20': 'The third day, Pharaoh’s birthday: a feast for all his servants on the lamplit terrace. He lifts up the heads of the butler and the baker.',
      '40:21': 'He restores the chief butler, who gives the cup into Pharaoh’s hand again.',
      '40:22': 'But he hangs the chief baker, as Joseph said: far out on the desert’s edge, birds circle a bare tree.',
      '40:23': 'The cell again. Yet the chief butler does not remember Joseph, but forgets him.',
    },

    setup(k) {
      return { cell: paintCell(k), cellMem: {}, ter: paintTerrace(k), terMem: {}, stars: D.makeStars(200, 480, 130) };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, where === 'cell' ? 'cell' : 'night', where === 'cell' ? 60 : 140, 3);
      f.haze = 0.09; f.wash = 0.7;
      if (where === 'cell') cell(f, s, A, t, v, n); else terrace(f, s, A, t, v, n);
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'cell') D.shaft(f, t, 120, FLOOR, 0.5, { spread: 30, lean: -70, color: 0xfff0d0 });
    },
  });
})(globalThis.Diorama);
