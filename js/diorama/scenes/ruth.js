// Ruth 1. A famine sends Elimelech, Naomi and their sons out of Beth-lehem to Moab, where the three men die.
// Naomi, with nothing left, sets out for home and tells her sons' widows to turn back. Orpah kisses her and goes;
// Ruth holds on to her: whither thou goest, I will go. They come to Beth-lehem at the beginning of barley harvest.
// Its own: a road along the top of the world. Wide violet tableland under towering evening cloud, a white road
// running through the frame from one country to the other, and three women on it, then two. Moab behind them is
// lilac and slate; Beth-lehem ahead is the only gold.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, lerp, bayer } = D;
  const placeOf = (n) => (n === 1 || n === 2 ? 'famine' : n <= 6 ? 'moab' : n <= 18 ? 'road' : 'town');
  const SKIES = {
    drought: { cols: [0xa08c74, 0xc4ac84, 0xe0c890, 0xecd49c, 0xf0dcaa], amb: [1.04, 0.94, 0.8] },
    moab: { cols: [0x6884b8, 0x98a8cc, 0xccc4d4, 0xe8d8d0, 0xf0e4d0], amb: [1.0, 0.98, 0.98] },
    grief: { cols: [0x4c5470, 0x6c7088, 0x908c9c, 0xb0a8a8, 0xc4bcb4], amb: [0.78, 0.78, 0.86] },
    set: { cols: [0x5870a8, 0x9490b8, 0xd4b0b8, 0xf0c8b0, 0xf8dcb4], amb: [0.98, 0.9, 0.9] },
    weep: { cols: [0x4c4c7c, 0x806c98, 0xc08ca0, 0xe8a898, 0xf4c49c], amb: [0.88, 0.78, 0.84] },
    vow: { cols: [0x3c3c70, 0x7c5890, 0xd87c84, 0xfca870, 0xffd080], amb: [0.94, 0.78, 0.76] },
    harvest: { cols: [0x5494cc, 0x8cbcd8, 0xc4dcd4, 0xf0e4b4, 0xfce8a4], amb: [1.12, 1.04, 0.88] },
  };
  const skyOf = (n) => (n <= 2 ? 'drought' : n === 4 ? 'moab' : n <= 5 ? 'grief' : n === 6 ? 'moab' : n <= 8 ? 'set' : n <= 13 ? (n === 9 ? 'weep' : 'set') : n <= 15 ? 'weep' : n <= 18 ? 'vow' : 'harvest');

  // ================================================================ the famine: a dead field below Beth-lehem (1:1-2)
  function paintTownHill(L, dry, seed) { // the town on its ridge, seen from the fields
    D.paintRange(L, { ridge: (x) => 104 + Math.max(0, 180 - x) * 0.12 + Math.sin(x / 60) * 10 + vnoise(x / 22, 0, seed) * 10, cols: dry ? [0xd8c094, 0xbca47c, 0x9c8468, 0x7c6858] : [0xc8cc94, 0xa8b078, 0x889464, 0x6c7a54], foot: dry ? 0xe0cc9c : 0xe0dca0, grain: 26, light: -1, seed });
  }
  const townHouses = (L, rise) => { for (let r = 0; r < 4; r++) for (let i = 0; i < 9 - r; i++) { const x = 330 + r * 12 + i * 23 + Math.floor(h2(i, r) * 8), y = 88 + r * 16 + rise, w = 20 + Math.floor(h2(r, i) * 9), h = 15 + Math.floor(h2(i, r + 5) * 9); L.rect(x, y - h, w, h, 0xe8d0a0); L.rect(x, y - h, w, 2, 0xfff0cc); L.rect(x + w - 6, y - h + 2, 6, h - 2, 0xb89470); L.rect(x + 4, y - 9, 5, 9, 0x6c5044); if (i % 2) L.rect(x + 11, y - h + 6, 2, 3, 0x6c5044); } };
  function paintFamine(k) {
    const L = k.layer(560, 270); paintTownHill(L, true, 3601); townHouses(L, 36);
    D.paintLand(L, { top: 0, line: (x) => 158 + Math.sin(x / 90) * 4, seed: 3602, cols: [0xe0c890, 0xd4b880, 0xc4a470, 0xb09060, 0x987a54], marks: [['crack', 13, [0xf0dcac, 0xa88458, 0x6c5040]], ['clod', 5, [0xd8bc88, 0x9c7c58, 0x6c5444]]], over: (x, wy) => D.trail(x, wy, 214 - (x - 280) * 0.08, 7, [0xf0dcb0, 0xdcc498], 3603) });
    for (let i = 0; i < 340; i++) { const p = h2(i, 31), y = 164 + p * 100, x = h2(i, 32) * 560, h = 3 + p * 11, a = (h2(i, 33) - 0.5) * 5; if (Math.abs(y - (214 - (x - 280) * 0.08)) < 13) continue; L.line(x, y, x + a, y - h, i % 3 ? 0xa88c5c : 0xc8ac74, 1); if (p > 0.4) L.line(x + a, y - h, x + a * 1.6, y - h + 3, 0x8c7450, 1); }
    return L;
  }
  function famine(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 120, 34, { r: 16, halo: 130, veil: 0.35 }); f.layer(A.famine, 1, { x: -40 });
    D.place(f, A.dead, 78, 196);
    const go = n === 2 ? 30 : 0, fam = [['elimelech', 'jared', 0], ['naomi', 'naomi', 34], ['mahlon', 'shem', 68], ['chilion', 'son2', 100]], cast = {};
    for (const [i, [key, who, d]] of fam.entries()) cast[key] = { person: who, x: 268 - go * 2.4 - d * -1, y: 226 + (i % 2) * 9, scale: 3, dir: -1, hold: i === 0 ? 'staff' : i === 2 ? 'sack' : null, look: n === 1 && i === 1 ? 'down' : 'ahead', hand: n === 1 && i === 0 ? [8, -13] : null };
    if (n === 2) { cast.elimelech.look = 'ahead'; cast.chilion.hold = 'sack'; }
    D.drawCast(f, s, A.mem, cast, { elimelech: 300, naomi: 334, mahlon: 368, chilion: 400 }, { walk: () => ({ pace: 26, max: 4 }) });
    const S = D.scaled(f.at(1), 420, 224, 3); D.creature(S, 'donkey', 420 - go, 224, { dir: -1, frame: n === 2 ? t * 3 : 0 });
  }

  // ================================================================ Moab: a house on the tableland, three graves (1:3-6)
  function paintMoab(k) {
    const L = k.layer(560, 270);
    D.paintRange(L, { ridge: (x) => 118 + Math.floor(Math.sin(x / 70) * 3) * 6 + vnoise(x / 30, 0, 3610) * 8, cols: [0xb8a4c4, 0x9c8cb0, 0x807498, 0x685f80], foot: 0xd0c0d0, grain: 34, strata: 7, light: -1, seed: 3611 });
    D.paintLand(L, { top: 0, line: 152, seed: 3612, cols: [0xc4b4b8, 0xb4a4a4, 0xa49290, 0x907e7e, 0x7c6c70], marks: [['stone', 8, [0xe0d0d4, 0x9c8c94, 0x5c5060]], ['grass', 7, [0xb8b890, 0x8c8c70, 0x5c5c54]]] });
    for (let i = 0; i < 1; i++) D.paintHouse(L, 330, 214, { w: 134, h: 84, side: 34, cols: [0x8c8490, 0x746c7c, 0x5a5264, 0x3e384c], brick: true, door: 48, doorH: 44, windows: [[20, 30], [104, 30]] }); // black basalt of Moab
    return L;
  }
  function moab(f, s, A, t, v, n) {
    f.camera(0); if (n === 4 || n === 6) D.shine(f, 360, 28, { r: 11, halo: 80 }); else D.overcast(f);
    D.drift(f, t, A.cloud, 0.2, 3, { y: 6 }); f.layer(A.moab, 1, { x: -40 });
    const P = f.at(1), grave = (x, y, k) => { const G = f.at(1, { reveal: k }); if (k < 0.02) return; for (let i = 0; i < 13; i++) G.ellipse(x - 18 + (i % 5) * 9 + (i > 4 ? 4 : 0) + (i > 8 ? 4 : 0), y - Math.floor(i / 5) * 5, 6, 4, [0xc8bcc4, 0xa89ca8, 0x8c8090][i % 3]); };
    grave(82, 196, 1); grave(142, 206, s.track('g1', n >= 5 ? 1 : 0, 2.5)); grave(200, 198, s.track('g2', n >= 5 ? 1 : 0, 3.5));
    const c = {}, at = (x, y, o) => ({ x, y, scale: 3, ...o });
    c.naomi = at(n === 3 ? 112 : n === 4 ? 200 : n === 5 ? 150 : 254, n === 4 ? 232 : 236, { dir: n === 4 ? 1 : n === 6 ? 1 : -1, pose: n === 3 || n === 5 ? 'kneel' : 'stand', look: n === 3 || n === 5 ? 'down' : n === 6 ? 'up' : 'ahead', hand: n === 6 ? [3, -14] : n === 4 ? [7, -12] : null });
    if (n <= 4) { c.mahlon = at(n === 3 ? 166 : 268, 240, { person: 'shem', dir: n === 3 ? -1 : 1, look: n === 3 ? 'down' : 'ahead', smile: n === 4 }); c.chilion = at(n === 3 ? 196 : 344, 244, { person: 'son2', dir: n === 3 ? -1 : 1, look: n === 3 ? 'down' : 'ahead', smile: n === 4 }); }
    if (n >= 4) { c.ruth = at(n === 4 ? 300 : n === 5 ? 218 : 290, 240, { dir: -1, smile: n === 4, look: n === 5 ? 'down' : 'ahead', pose: n === 5 ? 'kneel' : 'stand' }); c.orpah = at(n === 4 ? 376 : n === 5 ? 256 : 326, 244, { person: 'daughter', dir: -1, smile: n === 4, look: n === 5 ? 'down' : 'ahead', hold: n === 6 ? 'sack' : null }); }
    D.drawCast(f, s, A.mem, c, { naomi: 112, mahlon: 166, chilion: 196, ruth: 330, orpah: 356 }, { walk: () => ({ pace: 60, max: 3 }), wind: 0.4 });
  }

  // ================================================================ the road over the tableland (1:7-18)
  const roadY = (x) => 214 - Math.sin((x - 40) / 170) * 9;
  function paintRoad(k) {
    const L = k.layer(960, 270), far = k.layer(760, 270);
    // across the sunken sea, the hills of Judah: a gold line at the left, lilac behind the travellers
    D.paintRange(far, { ridge: (x) => 134 + Math.sin(x / 90) * 6 + vnoise(x / 24, 0, 3620) * 9, cols: [0xe4b8a8, 0xc498a4, 0xa07c9c, 0x806890], foot: 0xf0c8b0, grain: 26, light: -1, seed: 3621 });
    for (let x = 0; x < 760; x++) for (let y = 150; y < 176; y++) { const g = clamp((420 - x) / 300, 0, 1); far.put(x, y, mixc(0x9c88a8, 0xf4c088, g * 0.7 + (bayer(x, y) - 0.5) * 0.2)); }
    D.paintLand(L, { top: 0, line: (x) => 172 + Math.sin(x / 110) * 5, seed: 3622, cols: [0xb89cb0, 0xa88ca0, 0x967c90, 0x826a80, 0x6c586e], marks: [['stone', 7, [0xe0c8d0, 0x8c7488, 0x54445c]], ['grass', 14, [0xc8b8a0, 0x948478, 0x5c5060]]],
      over: (x, wy) => { const d = Math.abs(wy - roadY(x - 40)) + (vnoise(x / 9, wy / 4, 3623) - 0.5) * 6; return d < 13 ? (h2(x, wy) > 0.9 ? 0xc8b0a8 : d < 3 && x % 5 ? 0xf0dcc8 : 0xe4ccbc) : d < 15 ? 0x9c8090 : null; } });
    return { L, far };
  }
  function road(f, s, A, t, v, n) {
    const cam = s.track('cam', n === 7 ? 260 : n <= 13 ? 220 : n <= 15 ? 240 : n <= 17 ? 150 : 90, n === 18 ? 5 : 3.5);
    f.camera(cam);
    const low = n >= 16; D.shine(f, low ? 96 : 130, s.track('sunY', n >= 16 ? 128 : n >= 14 ? 108 : 80, 4), { r: low ? 17 : 13, halo: 130, cols: low ? [0xffe8b0, 0xffb060] : undefined });
    D.drift(f, t, A.tower, 0.12, 2, { y: 6 });
    f.layer(A.road.far, 0.3, { x: -20 }); f.layer(A.road.L, 1, { x: -40 });
    const X = 460, on = (x, dy) => Math.round(roadY(x) + dy), c = {}, S = 4;
    const nx = n === 7 ? X + 10 : n <= 13 ? X - 34 : n <= 15 ? X - 40 : n <= 17 ? X - 84 : 280;
    c.naomi = { x: nx, y: on(nx, 8), scale: S, dir: n === 7 || n === 18 ? -1 : 1, hold: n === 7 || n === 18 ? 'staff' : null, look: n === 13 || n === 9 ? 'down' : 'ahead', hand: { 8: [9, -14], 9: [8, -14], 11: [9, -11], 12: [2, -14], 13: [2, -19], 15: [9, -16] }[n] || null };
    const clasp = n === 14 || n === 16 || n === 17, rx = n === 7 ? X + 58 : n === 9 ? X + 4 : n <= 13 ? X + 32 : clasp || n === 15 ? nx + (clasp ? 24 : 34) : 326;
    c.ruth = { x: rx, y: on(rx, clasp ? 10 : 12), scale: S, z: 5000, dir: -1, look: n === 9 ? 'down' : 'ahead', pose: n === 16 ? 'kneel' : 'stand', hold: n === 18 ? 'sack' : null, hand: clasp ? (n === 16 ? [9, -13] : [8, -17]) : n === 10 ? [8, -13] : n === 9 ? [2, -20] : null };
    if (n <= 15) { const ox = n === 7 ? X + 104 : n <= 13 ? X + 76 : n === 14 ? (v < 2 ? nx + 72 : X + 130) : 682; c.orpah = { person: 'daughter', x: ox, y: on(ox, 14), scale: S, dir: n >= 14 && v > 2 ? 1 : -1, look: n === 9 || n === 14 ? 'down' : 'ahead', hand: n === 9 ? [2, -20] : n === 10 ? [8, -12] : n === 14 && v < 2 ? [9, -17] : null }; }
    D.drawCast(f, s, A.mem, c, { naomi: X + 90, ruth: X + 140, orpah: X + 180 }, { walk: () => ({ pace: 30, max: n === 15 ? 7 : 4 }), wind: 0.4 });
    if (clasp) f.light((nx + rx) / 2, 150, 90, n === 14 ? 0.35 : 0.75, 1);
    if (n === 17) f.light(nx, 160, 60, 0.4, 1);
  }

  // ================================================================ Beth-lehem at barley harvest (1:19-22)
  function paintHarvest(k) {
    const L = k.layer(560, 270), ears = k.layer(580, 90); paintTownHill(L, false, 3630); townHouses(L, 36);
    D.paintLand(L, { top: 0, line: (x) => 158 + Math.sin(x / 90) * 4, seed: 3631, cols: [0xf4dc88, 0xecc868, 0xe0b454, 0xd09e48, 0xbc883e], marks: [['grass', 22, [0xfff0a8, 0xe0b050, 0xa87434]]], over: (x, wy) => { const d = Math.abs(wy - (212 - (x - 280) * 0.1)) + (vnoise(x / 8, wy / 4, 3632) - 0.5) * 6; return d < 16 ? (h2(x, wy) > 0.9 ? 0xd4bc90 : 0xf0dcb4) : d < 18 ? 0xb08850 : null; } });
    for (let i = 0; i < 1500; i++) { const x = h2(i, 36) * 580, y = 90 - h2(i, 37) * 12, h = 34 + h2(i, 38) * 26, a = 3 + h2(i, 39) * 7; ears.line(x, y, x + a, y - h, i % 2 ? 0xc8963c : 0xe0b450, 1); ears.line(x + a, y - h, x + a + 3, y - h - 8, i % 3 ? 0xfce48c : 0xf0c860, 2); ears.line(x + a + 3, y - h - 8, x + a + 6, y - h - 14, 0xfff0b0, 1); }
    return { L, ears };
  }
  function town(f, s, A, t, v, n) {
    f.camera(s.track('tcam', n === 22 ? -24 : 10, 4)); D.shine(f, 110, 30, { r: 13, halo: 110 });
    f.layer(A.harvest.L, 1, { x: -40 }); D.place(f, A.olive, 60, 184);
    const nx = n === 22 ? 172 : 200, c = { naomi: { x: nx, y: 240, scale: 4, dir: 1, look: n === 20 ? 'down' : n === 22 ? 'up' : 'ahead', hold: 'staff', hand: n === 20 ? [2, -17] : n === 21 ? [7, -10] : null }, ruth: { x: nx - 42, y: 244, scale: 4, dir: 1, smile: n === 22, hold: 'sack', look: n === 21 ? 'down' : 'ahead' } };
    D.drawCrowd(f, s, A.mem, 'women', 9, (i) => ({ who: ['joanna', 'milcah', 'bilhah', 'wife', 'zilpah', 'daughter2', 'jochebed', 'shemwife', 'hamwife'][i], x: (n === 22 ? 350 : 262) + (i % 5) * 38 + (i > 4 ? 18 : 0), y: 204 + (i > 4 ? 34 : 6), scale: 3, dir: -1, look: n === 21 ? 'down' : 'ahead', hand: n === 19 && i % 2 ? [9, -13] : n === 20 && i % 3 === 0 ? [3, -18] : null }), { dur: 3 });
    for (let i = 0; i < 6; i++) { const x = 116 + i * 30, y = 172 + (i % 2) * 5; if (n === 22) D.person(f.at(1), x, y, { who: D.FOLK[i], figure: 'crowd', dir: i % 2 ? 1 : -1, pose: 'work', frame: t * 2 + i, look: 'down' }); }
    D.drawCast(f, s, A.mem, c, { naomi: 60, ruth: 20 }, { walk: () => ({ pace: 40, max: 4 }), wind: 0.4 });
    f.layer(A.harvest.ears, 1.15, { x: -40 + Math.round(Math.sin(t * 0.8) * 2), y: 204 });
  }

  D.scene({
    id: 'ruth',
    textArea: 'top',
    verses: {
      '1:1': 'Dead barley and cracked earth below Beth-lehem: a famine, and a man points his family away toward Moab.',
      '1:2': 'Elimelech and Naomi, with Mahlon and Chilion, their sons, take the road.',
      '1:3': 'In Moab Elimelech dies. Naomi kneels at his grave with her two sons.',
      '1:4': 'Ten years by a house of black stone: the sons marry women of Moab, Orpah and Ruth.',
      '1:5': 'Then there are three graves, and Naomi is left without her husband or her sons.',
      '1:6': 'She lifts her head: word has come that the LORD has given his people bread.',
      '1:7': 'Three women set out along the white road over the tableland, back toward Judah.',
      '1:8': 'Naomi stops and turns to them: go, each of you, back to your mother’s house.',
      '1:9': 'The LORD grant you rest. She kisses them, and they weep aloud.',
      '1:10': 'They reach out to her: surely we will return with you to your people.',
      '1:11': 'Turn back, my daughters; why should you go with me? Have I more sons to give you?',
      '1:12': 'Turn back; I am too old to have a husband.',
      '1:13': 'She covers her face: it is bitterer for me than for you, for the hand of the LORD is against me.',
      '1:14': 'They weep again. Orpah kisses her and turns away, but Ruth clings to her.',
      '1:15': 'Orpah walks away down the road behind them. Look, says Naomi, she has gone back; go after her.',
      '1:16': 'Ruth kneels in the last sun, holding her: do not ask me to leave you. Where you go, I will go.',
      '1:17': 'Where you die, I will die, and there will I be buried.',
      '1:18': 'Naomi says no more, and the two walk on together into the light.',
      '1:19': 'Beth-lehem at last, and all the women of the town come out: is this Naomi?',
      '1:20': 'She looks down: do not call me Naomi; call me Mara, for the Almighty has dealt bitterly with me.',
      '1:21': 'She opens an empty hand: I went out full, and the LORD has brought me home empty.',
      '1:22': 'Naomi and Ruth stand at the edge of ripe gold fields; it is the beginning of barley harvest.',
    },
    setup(k) {
      const tower = k.layer(620, 130), cloud = k.layer(620, 100);
      D.paintCloud(tower, 'cumulus', 3640, [0xfff0dc, 0xf4c8bc, 0xc898b0, 0x9478a0], 0.75); D.paintCloud(cloud, 'bars', 3641, [0xe8e0e8, 0xc4bccc, 0xa098b0], 0.6);
      return { mem: {}, tower, cloud, famine: paintFamine(k), moab: paintMoab(k), road: paintRoad(k), harvest: paintHarvest(k), dead: D.paintPlant(k, 'thorn', 3642, 2.2), olive: D.paintPlant(k, 'oak', 3643, 0.7, [0xc8d0a8, 0x98a880, 0x6e8462, 0x4e6650]) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { famine: 140, moab: 130, road: 150, town: 130 }[where], 3);
      f.haze = 0.1; f.wash = 0.5;
      ({ famine, moab, road, town })[where](f, s, A, t, v, n);
      A.where = where;
    },
    post(f, s, A) {
      const t = s.now;
      if (A.where === 'famine') D.haze(f, t * 2, 140, 220, 0xe8cc94, 0.35, 1);
      if (A.where === 'road') D.haze(f, t, 150, 182, 0xf4c8b8, 0.35, 0.5);
      if (A.where === 'town') D.particles(t, 0.25, 6, (i, age, u) => { const a = Math.sin(u * Math.PI) * 0.4; f.add((h2(i, 41) * 520 + age * 12) % 480, 130 + h2(i, 42) * 110 + Math.sin(age + i) * 6, a, a * 0.85, a * 0.45); });
    },
  });
})(globalThis.Diorama);
