// Matthew 11. A black rock cut open: a fortress on top in the last sun, and far down inside it one small lit cell with John in it. A white
// town climbing in steps from blue water, someone healed on every step. The Jordan seen out through its reeds, with what the people
// went out to see passing on the far bank. The lake from high up by night, its towns going dark one by one. And a great tree at
// sunrise, where people bent under loads come up the hill and put them down.
// Its own: weight. Rock, wind and dark in the first half, and then the loads on the grass.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, mixc } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const placeOf = (n) => (n === 2 || n === 3 || n === 18 ? 'rock' : n === 1 || (n >= 4 && n <= 6) || (n >= 15 && n <= 19) ? 'steps' : n <= 14 ? 'reeds' : n <= 24 ? 'lake' : 'tree');

  D.PEOPLE.jdisc = { ...D.PEOPLE.thomas, cloth: [0xd0a878, 0xa07c5c, 0x705448] };
  D.PEOPLE.jdisc2 = { ...D.PEOPLE.cainan, cloth: [0x94a8a4, 0x687c80, 0x485860] };
  D.PEOPLE.courtier = { ...D.PEOPLE.haran, cloth: [0xc878c0, 0x944c98, 0x643070] };
  D.PEOPLE.lame = { ...D.PEOPLE.jabal, cloth: [0xf0a868, 0xc07848, 0x885038] };
  D.PEOPLE.lepergrey = { ...D.PEOPLE.jared, cloth: [0xd4d4dc, 0xa4a4b4, 0x747488] };

  const SKIES = {
    noon: { cols: [0x2c74b8, 0x5c9ccc, 0x98c8dc, 0xd0e4e0, 0xf4f0d8], amb: [1.06, 1.02, 0.96] },
    soft: { cols: [0x5c88b8, 0x94b0c8, 0xd4ccc4, 0xf8dcb0, 0xffecc4], amb: [1.04, 0.94, 0.84] },
    rose: { cols: [0x4c5890, 0x9c80a4, 0xe0a09c, 0xfcc48c, 0xffe4a8], amb: [0.98, 0.84, 0.8] },
    fort: { cols: [0x3c2450, 0x7c3c5c, 0xc8605c, 0xf49860, 0xffcc80], amb: [0.9, 0.7, 0.68] },
    river: { cols: [0x2c5c78, 0x5c8c94, 0xa0b8a0, 0xe4d898, 0xfff0b0], amb: [0.94, 0.94, 0.82] },
    palace: { cols: [0x5c4878, 0xa8688c, 0xe89880, 0xfcc878, 0xffe8a4], amb: [0.94, 0.8, 0.74] },
    prophet: { cols: [0x18345c, 0x386484, 0x7ca0a0, 0xd4d4a4, 0xfff4bc], amb: [0.8, 0.86, 0.86] },
    force: { cols: [0x1c2030, 0x343848, 0x585458, 0x887068, 0xb88c68], amb: [0.62, 0.62, 0.7] },
    fire: { cols: [0x1c1030, 0x481c3c, 0x943844, 0xe07048, 0xffb464], amb: [0.7, 0.54, 0.6] },
    night: { cols: [0x081230, 0x101f48, 0x1c3464, 0x345480, 0x6480a0], amb: [0.56, 0.64, 0.86] },
    woe: { cols: [0x0a0c1c, 0x141830, 0x242444, 0x443650, 0x6c4854], amb: [0.44, 0.46, 0.64] },
    early: { cols: [0x4870a8, 0x90a4c0, 0xe0c0b4, 0xfcdc98, 0xfff0b4], amb: [0.92, 0.88, 0.8] },
    gold: { cols: [0x8cb0a8, 0xc8d498, 0xf4e88c, 0xfff0a4, 0xfff8cc], amb: [1.08, 1, 0.8] },
  };
  const skyOf = (n) => (n === 1 || n === 5 ? 'noon' : n === 4 || n === 6 ? 'soft' : n === 2 || n === 3 || n === 18 ? 'fort' : n === 7 ? 'river' : n === 8 ? 'palace' : n <= 11 ? 'prophet' : n === 12 ? 'force'
    : n === 13 ? 'prophet' : n === 14 ? 'fire' : n <= 17 ? 'noon' : n === 19 ? 'rose' : n <= 21 ? 'night' : n <= 24 ? 'woe' : n <= 27 ? 'early' : 'gold');

  // ---------------------------------------------------------------- the rock
  const CELL = [240, 214], TOP = (x) => 96 + 8 * Math.sin(x / 50) + 5 * Math.sin(x / 17) + 110 * clamp((x - 372) / 90, 0, 1) ** 1.3 + 74 * clamp((92 - x) / 110, 0, 1) ** 1.4;
  const inCell = (x, y) => { const dx = (x - CELL[0]) / 62, dy = y > CELL[1] ? 0 : (y - CELL[1]) / 40; return y <= CELL[1] + 16 && Math.hypot(dx, dy) + (vnoise(x / 9, y / 9, 701) - 0.5) * 0.16 < 1 && Math.abs(dx) < 1; };
  const inShaft = (x, y) => Math.abs(x - (292 - (y - 100) * 0.22)) < 6 + Math.sin(y / 7) * 1.2 && y > 80 && y < 186;
  function paintRock(k) {
    const far = k.layer(560, 110), rock = k.layer(480, 270), fort = k.layer(150, 84), road = k.layer(480, 270);
    D.paintRange(far, { ridge: D.ridge(702, 50, 30, 110, 0.4), cols: [0xe09c90, 0xb07484, 0x845878, 0x604868], foot: 0xf0b088, grain: 24, seed: 702, strata: 9 });
    const R = [0xf8b078, 0xb06c58, 0x744850, 0x4c3444, 0x342638, 0x22192c, 0x16111f];
    for (let x = 0; x < 480; x++) for (let y = Math.max(0, Math.round(TOP(x))); y < 270; y++) {
      const d = y - TOP(x), hole = inCell(x, y) || inShaft(x, y); if (hole) continue;
      const bed = y + (vnoise(x / 50, 3, 703) - 0.5) * 40 + x * 0.12, facet = vnoise((x + y * 0.4) / 17, y / 30, 704) - 0.5;
      let tone = 1.4 + clamp(d / 46, 0, 1) * 3.6 + facet * 1.8 + (D.mod(bed, 17) < 1.4 ? 0.8 : 0) + (h2(Math.floor(bed / 17), 705) - 0.5) * 0.7;
      if (d < 2) tone = 0;
      for (const [ox, oy] of [[3, 0], [-3, 0], [0, -4], [0, 3]]) if (inCell(x + ox, y + oy)) tone = Math.min(tone, 2.4);
      rock.put(x, y, pick(R, tone, x, y));
    }
    for (let y = 160; y < 236; y++) for (let x = 170; x < 312; x++) if (inCell(x, y) || inShaft(x, y)) { const d = Math.hypot((x - 262) / 60, (y - 226) / 40), floor = y > CELL[1] + 6; road.put(x, y, pick([0xfce0b0, 0xd0a084, 0x946864, 0x644854, 0x3c2e40], (floor ? 0.4 : 1) + d * 2.6 + (vnoise(x / 6, y / 5, 706) - 0.5) * 1.4 + (floor && y % 6 === 0 ? 0.7 : 0), x, y)); }
    for (let y = 80; y < 180; y++) for (let x = 260; x < 312; x++) if (inShaft(x, y)) road.put(x, y, pick([0xfce0b0, 0xb48474, 0x744c58, 0x4c3448], 0.6 + (y - 90) / 40, x, y));
    // Herod's fortress: curtain wall, four towers
    const S = [0xffe4b0, 0xf0b484, 0xbc7c68, 0x805060, 0x503850];
    const block = (x0, w, y0, y1) => { for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) { if (y < y0 + 4 && x % 8 > 4) continue; const c = Math.floor(y / 5); fort.put(x0 + x, y, pick(S, 0.4 + (1 - x / w) * 2.4 + (h2(Math.floor((x + c * 3) / 8), c + 707) - 0.5) * 0.8 + (y % 5 === 0 ? 0.6 : 0), x, y)); } };
    block(12, 126, 40, 84); block(4, 24, 22, 84); block(52, 30, 6, 84); block(118, 28, 18, 84); block(90, 18, 30, 84);
    for (const [x, y] of [[14, 36], [62, 22], [72, 22], [130, 34], [97, 44]]) { fort.glow(x, y, [1, 0.8, 0.4], 1); fort.glow(x, y + 1, [1, 0.7, 0.3], 1); fort.rect(x + 1, y, 2, 4, 0x3c2438); }
    return { far, rock, fort, inside: road };
  }
  function rock(f, s, A, t, v, n) {
    const R = A.rock, P = f.at(1);
    f.camera(0);
    D.shine(f, 404, 128, { r: 13, halo: 170, cols: [0xffecb0, 0xffb068] });
    f.layer(R.far, 1, { x: -40, y: 138 });
    D.flock(P, t, 7, 76, 0x5c3048);
    f.layer(R.fort, 1, { x: 122, y: 26 });
    f.layer(R.inside, 1); f.layer(R.rock, 1);
    f.light(256, 206, 92, 1.05 + 0.05 * Math.sin(t * 2), 1);
    const cast = { jbap: { person: 'baptist', x: n === 3 ? 254 : 232, y: 230, dir: n === 18 ? 1 : 1, pose: n === 2 && v < 2.6 ? 'sit' : n === 18 && v > 2 ? 'kneel' : 'stand', look: n === 18 ? 'up' : 'ahead', hand: n === 2 && v > 3 ? [6, -14] : n === 3 && v > 0.8 ? [7, -16] : null } };
    if (n === 2) { cast.jdisc = { x: 270, y: 230, dir: -1, look: 'ahead' }; cast.jdisc2 = { x: 284, y: 230, dir: -1 }; }
    const out = {};
    if (n === 3) { const go = v < 0.3 ? 300 : 420; out.gA = { person: 'jdisc', x: go, dir: 1 }; out.gB = { person: 'jdisc2', x: go - 14, dir: 1, hold: 'staff' }; }
    if (n === 18) [[190, 1], [206, 1], [330, -1]].forEach(([x, d], i) => { out[`sc${i}`] = { person: ['nahor', 'terah', 'haran'][i], x, dir: d, look: 'down', hand: v > 1 + i * 0.6 ? [7, -12] : null }; });
    D.drawCast(f, s, A.mem, out, { gA: 300, gB: 286, sc0: 190, sc1: 206, sc2: 330 }, { feet: (x) => Math.round(TOP(x)) + 1, fade: 0.8, walk: () => ({ pace: 14, max: 8 }) });
    D.drawCast(f, s, A.mem, cast, { jbap: 232, jdisc: 300, jdisc2: 300 }, { fade: 1 });
    A.cell = 1;
  }

  // ---------------------------------------------------------------- the white steps
  // landings: [row, left, right]; the town goes up to the right
  const STEPS = (x) => 246 - 100 * D.smooth(clamp((x - 96) / 330, 0, 1));
  const stepRow = (x) => { const q = Math.floor((x - 6) / 22) * 22 + 17; return Math.round(STEPS(q)); };
  function paintSteps(k) {
    const far = k.layer(560, 90), town = k.layer(480, 270), stairs = k.layer(560, 270);
    D.paintRange(far, { ridge: D.ridge(711, 40, 32, 120, 0.4), cols: [0xc0d8e8, 0x90b4d4, 0x6c94bc, 0x54789c], foot: 0xe0ece8, grain: 24, seed: 711 });
    const W = [0xffffff, 0xf8ecd8, 0xd8c8c8, 0xa8a4bc, 0x747898];
    const house = (x0, foot, w, h, o) => {
      for (let y = foot - h; y <= foot; y++) for (let x = 0; x < w; x++) { const side = x > w * 0.72; town.put(x0 + x, y, pick(W, (side ? 2.4 : 0.5) + (y - foot + h) / h * 0.6 + (vnoise((x0 + x) / 6, y / 5, 712) - 0.5) * 0.5 + (y < foot - h + 2 ? -1 : y < foot - h + 4 ? 1 : 0), x0 + x, y)); }
      if (o.dome) for (let y = -o.dome; y <= 0; y++) for (let x = -o.dome; x <= o.dome; x++) if (Math.hypot(x, y) <= o.dome) town.put(x0 + w * 0.36 + x, foot - h + y, pick(W, 0.8 + x / o.dome * 1.8 + y / o.dome * 0.4, x, y));
      for (const [wx, wy, blue] of o.win || []) { for (let y = 0; y < 12; y++) for (let x = 0; x < 7; x++) if (y > 2 || Math.abs(x - 3) < 1.5 + y) town.put(x0 + wx + x, foot - h + wy + y, blue ? (x === 3 ? 0x24507c : 0x3c7cac) : 0x4c5878); }
      if (o.door) for (let y = 0; y < 26; y++) for (let x = 0; x < 15; x++) if (y > 5 || Math.hypot((x - 7) / 7.5, (y - 6) / 6) < 1) town.put(x0 + o.door + x, foot - 25 + y, x === 7 ? 0x24507c : x < 1 || x > 13 ? 0xd8c8c8 : pick([0x5c9cc4, 0x3c7cac, 0x2c5c8c], x / 7 + y / 22, x, y));
    };
    house(330, 150, 58, 62, { win: [[12, 18, 1]], dome: 0 }); house(404, 138, 80, 78, { win: [[16, 20, 1], [36, 20, 0]], dome: 17 }); house(276, 170, 48, 46, { win: [[10, 14, 0]] }); house(374, 158, 60, 44, { win: [[38, 14, 1]], door: 12 });
    house(226, 194, 58, 46, { win: [[34, 12, 1]], door: 10 }); house(434, 156, 60, 50, { door: 14 }); house(306, 178, 60, 38, { door: 18, win: [[42, 10, 0]] }); house(170, 216, 52, 40, { win: [[32, 12, 1]], door: 8 });
    for (let x = 0; x < 560; x++) { const sx = x - 40, r = stepRow(sx), edge = D.mod(sx - 6, 22); for (let y = r; y < 270; y++) { const d = y - r; let tone = d < 9 ? 0.3 + (h2(Math.floor((sx + 300) / 11), 713) - 0.5) * 0.6 : 1.6 + clamp((d - 9) / 60, 0, 1) * 1.8 + (h2(Math.floor((sx + Math.floor(d / 8) * 9) / 19), Math.floor(d / 8) + 714) - 0.5) * 0.9 + (d % 8 === 0 ? 0.7 : 0); if (edge < 2 && sx > 96) tone += 1; if (d < 1) tone = 0; stairs.put(x, y, pick([0xfffaf0, 0xf0dcc4, 0xccb4ac, 0x9c94ac, 0x6c7090, 0x4c5474], tone, x, y)); } }
    return { far, town, stairs, vine: D.paintPlant(k, 'broom', 715, 0.9, [0xf890b4, 0xe05c90, 0xa83c78, 0x4c7c50]), cypress: D.paintPlant(k, 'cypress', 716, 1.3), big: D.paintPlant(k, 'cypress', 717, 1.7) };
  }
  function steps(f, s, A, t, v, n) {
    const S = A.steps, P = f.at(1), cast = {}, r = (x, d) => stepRow(x) + 5 + (d || 0);
    f.camera(0);
    D.shine(f, n >= 15 ? 92 : 120, n === 19 ? 128 : 66, { r: 10, halo: 130 });
    D.drift(f, t, A.cloud, 0.06, 1.3, { x: -60, y: 54 });
    f.layer(S.far, 1, { x: -40, y: 122 });
    D.drawSea(f, t, 172, n === 19 ? [0xffe0b0, 0xe0a8a0, 0xa07c98, 0x68608c] : [0xf0fcf8, 0x5cb0cc, 0x3488b4, 0x20649c], 0.2);
    f.layer(A.boat.back, 1, { x: 40 + Math.round(Math.sin(t * 0.2) * 5), y: 182 - A.boat.deck }); f.layer(A.boat.front, 1, { x: 40 + Math.round(Math.sin(t * 0.2) * 5), y: 182 - A.boat.deck });
    f.layer(S.town, 1); D.place(f, S.cypress, 300, 170); D.place(f, S.big, 218, 212);
    f.layer(S.stairs, 1, { x: -40 });
    for (const [x, y] of [[392, 162], [452, 160], [246, 198], [196, 220]]) D.place(f, S.vine, x, y);
    const who = (key, person, x, o, d) => { cast[key] = { person, scale: 1.5, x, ...o }; };
    const JX = n === 1 ? (v < 0.3 ? 130 : 232) : n === 19 ? 180 : 214;
    if (n === 1) { who('sj', 'jesus', JX, { dir: 1 }); who('p1', 'peter', JX - 34, { dir: 1 }); who('p2', 'john', JX - 58, { dir: 1 }); }
    if (n >= 4 && n <= 6) {
      who('sj', 'jesus', JX, { dir: n === 5 ? 1 : -1, hand: n === 5 ? [8, -18] : v > 0.8 ? [7, -15] : null });
      who('d1', 'jdisc', n === 6 && v > 3 ? 120 : 176, { dir: n === 6 && v > 3 ? -1 : 1, look: n === 5 ? 'up' : 'ahead' }); who('d2', 'jdisc2', n === 6 && v > 3 ? 94 : 150, { dir: n === 6 && v > 3 ? -1 : 1, hold: 'staff' });
      // one on every step: sight, feet, clean skin, hearing, life, good news
      const heal = (i) => (n === 6 ? 1 : n === 5 ? clamp((v - 0.6 - i * 0.85) / 0.7, 0, 1) : 0);
      [['blind', 'bartholomew'], ['lame', 'lame'], ['leper', 'lepergrey'], ['deaf', 'philip'], ['dead', 'daughter'], ['poor', 'milcah']].forEach(([key, person], i) => {
        const x = 254 + i * 41, k = heal(i), done = k > 0.5;
        const O = { blind: { blink: !done, look: 'up', hold: done ? undefined : 'staff', hand: done ? [6, -20] : null }, lame: { pose: done ? 'stand' : 'sit', look: done ? 'up' : 'down', hand: done ? [6, -20] : null }, leper: { look: done ? 'ahead' : 'down', cloth: done ? [0xfff4d8, 0xe4cca4, 0xb09878] : undefined, hand: done ? [6, -16] : null },
          deaf: { hand: done ? [6, -18] : [2, -21], look: 'ahead' }, dead: { pose: done ? 'sit' : 'lie', blink: !done, look: 'up' }, poor: { pose: 'sit', look: done ? 'up' : 'down', smile: done, hand: done ? [6, -14] : null } }[key];
        if (key === 'lame' && !done) delete O.hand;
        if (O.cloth === undefined) delete O.cloth;
        who(key, person, x, { dir: -1, ...O });
        if (k > 0) f.light(x, r(x) - 18, 34, k * 0.8, 1);
      });
    }
    if (n >= 15 && n <= 17) {
      who('sj', 'jesus', 180, { dir: 1, look: 'ahead', hand: v > 0.8 && n !== 17 ? [7, -17] : null });
      const kids = [[250, 'son2'], [272, 'daughter'], [294, 'jubal'], [338, 'isaac'], [360, 'daughter2'], [382, 'son2']];
      kids.forEach(([x, w], i) => {
        const pipe = i < 3, glad = n === 17 && v < 3.4, sad = n === 17 && v >= 3.4;
        const y = r(x) - (pipe && glad ? Math.round(Math.abs(Math.sin(t * 5 + i)) * 3) : 0);
        const Q = D.scaled(P, x, y, 1.1);
        D.person(Q, x, y, { who: w, figure: 'child', dir: pipe ? 1 : -1, pose: !pipe || n === 16 ? 'sit' : 'stand', look: sad && pipe ? 'down' : 'ahead', hand: pipe && n >= 16 ? (glad ? [5, -18] : sad ? [3, -20] : [6, -15]) : null, blink: (t + i) % 4 < 0.12 });
        if (glad && i === 0) for (let j = 0; j < 9; j++) P.put(x + 6 + j, y - 19 + j * 0.5, 0xb87848);
      });
      if (n === 15) f.light(180, r(180) - 20, 90, 0.5, 1);
    }
    if (n === 19) {
      who('sj', 'jesus', 214, { dir: 1, pose: 'sit', hand: [6, -13], smile: true });
      [['matthew', 254, -1], ['tubalcain', 296, -1], ['zillah', 322, -1], ['lamech', 170, 1]].forEach(([p, x, d], i) => who(`g${i}`, p, x, { dir: d, pose: 'sit', smile: true, hand: Math.sin(t * 0.9 + i * 2) > 0 ? [5, -14] : null }));
      P.rect(228, r(232) - 6, 18, 6, 0xc89468); P.rect(227, r(232) - 8, 20, 2, 0xf4d0a0); D.fire(P, t, 237, r(232) - 9, 2, 6, 1); f.light(237, r(232) - 16, 96, 0.8, 1);
      if (v > 1.5) { who('ph', 'nahor', 408, { dir: -1, turban: [0xfcf4e0, 0xd0c0a8], hand: [8, -17] }); who('ph2', 'terah', 434, { dir: -1, turban: [0xfcf4e0, 0xd0c0a8], look: 'down' }); }
    }
    D.drawCast(f, s, A.mem, cast, { sj: 130, p1: 96, p2: 72, d1: 110, d2: 84, blind: 254, lame: 295, leper: 336, deaf: 377, dead: 418, poor: 459, g0: 254, g1: 296, g2: 322, g3: 170, ph: 440, ph2: 466 }, { feet: (x) => Math.round(lerp(stepRow(x), stepRow(x + 22), clamp((D.mod(x - 6, 22) - 11) / 11, 0, 1))) + 5, fade: 0.9, walk: () => ({ pace: 26, max: 5 }) });
  }

  // ---------------------------------------------------------------- through the reeds
  function paintReeds(k) {
    const bank = k.layer(600, 110), far = k.layer(600, 90), palace = k.layer(170, 90), near = [0, 1, 2].map(() => k.layer(620, 260));
    D.paintRange(far, { ridge: D.ridge(721, 48, 36, 100, 0.4), cols: [0xd8d0b0, 0xacb49c, 0x809488, 0x647c78], foot: 0xf0e4b0, grain: 24, seed: 721 });
    D.paintLand(bank, { top: 120, line: (x) => 136 + Math.sin(x / 50) * 4 + Math.sin(x / 17), bottom: 176, seed: 722, cols: [0xf0e0a4, 0xd0b878, 0xa89458, 0x787c4c], marks: [['grass', 16, [0xf0e8a8, 0xa8a45c, 0x646c44]]], over: (x, y) => (y > 165 + Math.sin(x / 21) * 2 ? false : null) });
    const G = [0xfff0b4, 0xf4c878, 0xc88c58, 0x8c5c50, 0x5c4050];
    for (let y = 8; y < 90; y++) for (let x = 0; x < 170; x++) { const mid = Math.abs(x - 85), roof = y < 22 ? mid < 34 - (22 - y) * 1.6 : y < 30 ? mid < 78 : mid < 74; if (!roof) continue; const col = D.mod(x - 5, 16), tone = y < 30 ? (y % 8 === 0 ? 1.6 : 0.4 + mid / 90) : col < 9 ? Math.abs(col - 3) * 0.34 : 3.2 + (y > 74 ? -0.8 : 0); palace.put(x, y, pick(G, tone + (y > 84 ? -1 : 0), x, y)); }
    // reeds: three screens of them, each stem with a plume; open in the middle
    near.forEach((L, z) => { const C = [[0xf4e498, 0xb4b468, 0x7c8850, 0x546444], [0xccb868, 0x7c8848, 0x506440, 0x344838], [0x8c8c50, 0x4c5c3c, 0x304434, 0x20302c]][z], count = [120, 84, 46][z];
      for (let i = 0; i < count; i++) { let u = h2(i, 723 + z); u = u < 0.5 ? Math.pow(u * 2, 1.25) * 0.42 : 1 - Math.pow((1 - u) * 2, 1.25) * 0.42; const x0 = u * 620, open = Math.abs(x0 - 310) / 310, tall = (70 + h2(i, 726) * 60 + open * 100) * (0.72 + z * 0.12), lean = (h2(i, 727) - 0.4) * 36, w = 1 + z * 0.9;
        for (let j = 0; j < tall; j++) { const q = j / tall, x = x0 + lean * q * q, y = 259 - j; for (let d = 0; d < w; d++) L.put(x + d, y, C[j % 26 < 2 ? 3 : d < 1 ? 1 : 2]); }
        const side = Math.sign(lean) || 1, long = 20 + z * 8;
        for (let j = 0; j < long * 2.2; j++) {                              // the plume: fine hairs blown to one side
          const q = h2(j, i * 3), bx = x0 + lean + side * q * long * 0.35, by = 259 - tall - 8 - z * 2 + q * long, len = (4 + z * 2.4) * (1 - Math.abs(q - 0.45));
          for (let d = 0; d < len; d++) L.put(bx + side * d, by + d * 0.75, C[d > len * 0.6 ? 0 : j % 3 ? 1 : 0]);
        }
        for (let q = 0; q < 2; q++) { const at = 0.3 + h2(i, 728 + q) * 0.4, dir = h2(i, 730 + q) > 0.5 ? 1 : -1, len = 28 + h2(i, 732) * 24 + z * 8; for (let j = 0; j < len; j++) for (let d = 0; d < Math.max(1, (1 - j / len) * (2 + z)); d++) L.put(x0 + lean * at * at + dir * j * 0.8, 259 - tall * at - Math.sin((j / len) * 2.6) * 15 + d, C[d ? 2 : 0]); }
      } });
    return { bank, far, palace, near };
  }
  function reeds(f, s, A, t, v, n) {
    const R = A.reeds, P = f.at(1), two = { scale: 1 }, cast = {}, wild = s.track('wild', n === 7 ? 1 : n === 12 ? 1.6 : 0.35, 2);
    f.camera(0);
    if (n === 12) D.overcast(f); else D.shine(f, 246, n === 8 ? 96 : n === 14 ? 118 : 74, { r: 11, halo: 150 });
    f.layer(R.far, 1, { x: -60, y: 72 });
    const C = n === 14 ? [0xffd48c, 0xd87c58, 0x8c4454, 0x4c2844] : n === 12 ? [0xb8b0a8, 0x747c84, 0x4c5864, 0x2c3848] : n === 8 ? [0xffecb4, 0xe0a890, 0xa07488, 0x64547c] : [0xfff8d0, 0x9cbcac, 0x5c9098, 0x346880];
    D.drawSea(f, t, 158, C, 0.15 + wild * 0.2);
    const pal = s.track('palace', n === 8 ? 1 : 0, 2.4);
    if (pal > 0) f.layer(R.palace, 1, { x: 160, y: 58, reveal: pal, seed: 3 });
    f.layer(R.bank, 1, { x: -60, y: 120 });
    const by = 158;
    if (n === 7) D.drawCrowd(f, s, A.mem, 'gone', 16, (i) => ({ x: Math.round(150 + h2(i, 741) * 190), y: Math.round(148 + h2(i, 742) * 10), ...D.idle(t, i, 1), look: 'ahead' }), {});
    if (n === 8) { cast.courtier = { x: 214, y: by, dir: 1, turban: [0xf4d070, 0xc89038], hand: [5, -14] }; cast.courtier2 = { person: 'courtier', cloth: [0xf4ecd8, 0xd4a858, 0x94683c], x: 262, y: by, dir: -1, turban: [0xf4d070, 0xc89038] }; }
    if (n >= 9 && n <= 13) {
      cast.bap = { person: 'baptist', scale: 2, x: 246, y: by + 1, dir: n === 11 ? 1 : 1, look: n === 9 ? 'up' : 'ahead', hand: n === 10 ? [9, -17] : n === 12 ? null : n === 13 ? [7, -18] : null };
      f.light(246, 128, n === 11 ? 120 : 80, n === 12 ? 0.35 : 0.9, 1);
      if (n === 10) { for (let y = 164; y < 262; y++) { const w = 3 + (y - 164) * 0.24; for (let d = -w; d <= w; d++) if (h2(Math.floor(d / 3) + Math.floor(t * 3 + y / 3), y) < 0.62 * (1 - Math.abs(d) / (w + 1)) * clamp(v / 2, 0, 1)) P.glow(246 + d * 1.6, y, [1, 0.94, 0.68], 1.05); } }
      if (n === 11) { D.person(P, 288, by, { who: 'son2', dir: -1, look: 'up', smile: true, hand: [6, -15] }); f.light(288, 146, 40, clamp(v - 1, 0, 1), 1); }
      if (n === 13) [[118, 'elijah'], [150, 'samuel'], [182, 'moses'], [312, 'elisha'], [346, 'isaac'], [376, 'jonah']].forEach(([x, w], i) => { const k = clamp(v * 0.8 - i * 0.4, 0, 1); if (k > 0) { D.person(f.at(1, { reveal: k * 0.85 }), x, by - 2, { who: w, figure: 'vision', old: i !== 4, dir: x < 246 ? 1 : -1, hand: [6, -16], hold: undefined }); f.light(x, by - 16, 26, k * 0.6, 1); } });
    }
    if (n === 12) for (let i = 0; i < 7; i++) { const x = D.mod(80 + i * 52 + v * 34, 420) + 20; D.drawHorse(P.as('crowd'), x, by - 1 - (i % 2) * 3, 0.9, 1, [0x6c5c64, 0x483c48, 0x2c2434], t + i * 0.3, true); D.person(P, x - 1, by - 14 - (i % 2) * 3, { who: 'lamech', figure: 'crowd', dir: 1, pose: 'sit', hand: [7, -18] }); }
    if (n === 14) {
      // Elias, who was to come: the chariot of fire, over the river and in it
      const x = Math.round(lerp(70, 330, clamp(v / 9, 0, 1))), y = Math.round(126 - Math.sin(clamp(v / 9, 0, 1) * 2.6) * 34), Q = P.as('chariot');
      const F = { as: () => F, poly: (pts, c) => { const ys = pts.map((q) => q[1]); for (let b = Math.floor(Math.min(...ys)); b <= Math.max(...ys); b++) { const hit = []; pts.forEach((q, i) => { const w = pts[(i + 1) % pts.length]; if ((q[1] <= b) !== (w[1] <= b)) hit.push(q[0] + ((b - q[1]) / (w[1] - q[1])) * (w[0] - q[0])); }); hit.sort((m, o) => m - o); for (let i = 0; i + 1 < hit.length; i += 2) for (let a = Math.round(hit[i]); a <= hit[i + 1]; a++) F.put(a, b, c); } },
         put: (a, b, c) => Q.glow(a, b, c === 1 ? [1, 0.94, 0.66] : c === 2 ? [1, 0.74, 0.32] : [1, 0.46, 0.16], 1.1), rect: (a, b, w, h) => { for (let i = 0; i < w; i++) for (let j = 0; j < h; j++) F.put(a + i, b + j); }, line: (a, b, c, d, col) => { const m = Math.ceil(Math.hypot(c - a, d - b)) || 1; for (let i = 0; i <= m; i++) F.put(a + (c - a) * i / m, b + (d - b) * i / m, col); }, ellipse: (cx, cy, rx, ry, c) => { for (let a = -rx; a <= rx; a++) for (let b = -ry; b <= ry; b++) if ((a / rx) ** 2 + (b / ry) ** 2 <= 1) F.put(cx + a, cy + b, typeof c === 'function' ? c(cx + a, cy + b) : c); } };
      D.drawHorse(F, x + 46, y, 1.5, 1, [1, 2, 3], t, true); D.drawHorse(F, x + 38, y - 5, 1.5, 1, [1, 2, 3], t + 0.2, true);
      for (let a = 0; a < 6.3; a += 0.09) { Q.glow(x + Math.cos(a) * 8, y - 8 + Math.sin(a) * 8, [1, 0.5, 0.16], 1.2); if (Math.floor((a + t * 6) / 0.785) % 2) Q.glow(x + Math.cos(a) * 4, y - 8 + Math.sin(a) * 4, [1, 0.7, 0.3], 1); }
      F.rect(x - 11, y - 22, 22, 4); F.line(x + 10, y - 15, x + 32, y - 14); F.line(x + 10, y - 14, x + 32, y - 13);
      D.fire(P, t, x - 14, y - 12, 9, 20, 1); D.fire(P, t + 2, x - 28, y - 10, 7, 13, 0.8);
      D.person(P, x, y - 22, { who: 'elijah', dir: 1, look: 'up', hand: [7, -18] });
      f.light(x, y - 12, 150, 1, 1); A.trail = [x, y];
      D.drawCrowd(f, s, A.mem, 'see', 9, (i) => ({ x: Math.round(150 + i * 24 + h2(i, 9) * 9), y: by - (i % 3) * 3, dir: 1, look: 'up' }), {});
    }
    D.drawCast(f, s, A.mem, cast, { bap: 246, courtier: 200, courtier2: 280 }, { fade: 1.2 });
    R.near.forEach((L, z) => f.layer(L, 1, { x: -70 + Math.round(Math.sin(t * (1 + wild) - z * 0.9) * (1.5 + z * 1.6) * (0.5 + wild) + wild * (4 + z * 5)), y: 22 + z * 7 }));
    if (n === 7) { const Q = f.at(1), J = 330; D.person(D.scaled(Q, J, 262, 2), J, 262, { who: 'jesus', dir: -1, hand: v > 0.8 ? [8, -19] : null }); D.person(D.scaled(Q, 128, 266, 2), 128, 266, { who: 'joanna', dir: 1, look: 'ahead' }); D.person(D.scaled(Q, 96, 262, 2), 96, 262, { who: 'nahor', dir: 1 }); f.light(J, 226, 90, 0.8, 1); }
  }

  // ---------------------------------------------------------------- the lake from above
  const TOWNS = [['chorazin', 318, 118, 0.62], ['bethsaida', 214, 150, 0.7], ['capernaum', 92, 196, 1.2]];
  function paintLake(k) {
    const far = k.layer(560, 110), land = k.layer(560, 270), towns = TOWNS.map(() => [k.layer(150, 80), k.layer(150, 80)]);
    D.paintRange(far, { ridge: (x) => D.ridge(751, 74, 34, 90, 0.5)(x) - 38 * Math.exp(-(((x - 420) / 60) ** 2)), cols: [0xa8bcdc, 0x7490bc, 0x4c6898, 0x344c78], foot: 0x5c7ca4, snow: 12, grain: 22, seed: 751 });
    const shoreX = (y) => 196 + (y - 100) * 0.02 + 90 * Math.sin((y - 88) / 46) - (y - 100) * 0.5 + Math.sin(y / 7) * 3;    // the west shore, winding down toward us
    D.paintLand(land, { top: 0, line: (x) => 104 + Math.sin(x / 40) * 3, bottom: 270, seed: 752, cols: [0x7c98a4, 0x54787c, 0x385c5c, 0x284448, 0x1c3038], marks: [['grass', 9, [0x8cb09c, 0x4c7068, 0x203a3c]]],
      over: (x, y) => { const sx = x - 40, w = shoreX(y), e = 470 - (y - 104) * 0.22 + Math.sin(y / 11) * 5; if (sx > w && sx < e && y > 112) return sx < w + 2 || sx > e - 2 || y < 114 ? 0xb8ccd0 : false; const dx = Math.abs(sx - w + 22 + (y - 100) * 0.12); return dx < 1.5 + (y - 100) * 0.02 ? 0x8ca0a0 : null; } });
    TOWNS.forEach(([, , , z], i) => [0, 1].forEach((lit) => D.paintVillage(towns[i][lit], { x0: 10, x1: 10 + Math.round(104 * z), base: () => 74, cols: [0x8c9cbc, 0x60749c, 0x405078, 0x2c385c], rows: i === 2 ? 5 : 3, seed: 753 + i, lit: lit ? 0 : 0.95 })));
    return { far, land, towns };
  }
  function lake(f, s, A, t, v, n) {
    const K = A.lake, P = f.at(1), cast = {};
    f.camera(0);
    D.drawStars(f, t, A.stars, n <= 21 ? 0.9 : 0.4);
    if (n <= 21) D.moon(f, 286, 46, 1, 11);
    f.layer(K.far, 1, { x: -40, y: 12 });
    D.drawSea(f, t, 108, n <= 21 ? [0xe8f0f4, 0x54789c, 0x2c4c78, 0x182c54] : [0x8c80a0, 0x3c4468, 0x20284c, 0x121834], 0.15);
    f.layer(K.land, 1, { x: -40 });
    const dark = [n >= 22 || (n === 21 && v > 1.6), n >= 22 || (n === 21 && v > 3.6), n >= 24 || (n === 23 && v > 4)];
    const sink = s.track('sinks', n >= 24 || (n === 23 && v > 3.6) ? 1 : 0, 3), lift = s.track('lifts', n === 23 && v < 3.6 ? 1 : 0, 1.6);
    TOWNS.forEach(([key, x, y], i) => {
      const off = s.track(`${key}Dark`, dark[i] ? 1 : 0, 1.6), drop = i === 2 ? Math.round(sink * 34 - lift * 6) : 0;
      const o = { x: x - 60, y: y - 74 + drop, clipBottom: y + 1 };
      f.layer(K.towns[i][1], 1, o); if (off < 1) f.layer(K.towns[i][0], 1, { ...o, reveal: 1 - off });
      if (off < 1) for (let q = 0; q < [16, 20, 44][i]; q++) {
        const u = h2(q, 791 + i), hx = x - 46 + u * 96 * TOWNS[i][3], top = [14, 17, 34][i] * (1 - Math.abs(u - 0.45) * 1.7), hy = y - 4 - h2(q, 795 + i) * Math.max(2, top) + drop, k = clamp((1 - off) * 2.4 - h2(q, 799), 0, 1) * (0.9 + 0.2 * Math.sin(t * 3 + q));
        if (hy < y && k > 0) { P.glow(hx, hy, [1, 0.78, 0.36], k * 1.2); P.glow(hx + 1, hy, [1, 0.66, 0.28], k * 1.1); P.glow(hx, hy + 1, [1, 0.6, 0.24], k); }
      }
      f.light(x, y - 12, i === 2 ? 90 : 44, (1 - off) * (n === 20 ? 0.7 : 0.55) + (i === 2 ? lift * 0.7 : 0), 1);
    });
    if (n === 22) { for (const [x, y] of [[424, 122], [446, 124]]) { for (let i = 0; i < 9; i++) { P.glow(x + i * 2, y - (i % 3) * 2, [1, 0.8, 0.46], clamp(v - 0.6, 0, 1) * 1.1); } f.light(x + 8, y, 40, 0.8 * clamp(v - 0.6, 0, 1), 1); } }
    if (n === 24) { for (let i = 0; i < 6; i++) D.fire(P, t + i, 398 + i * 11, 124, 4, 10 + (i % 3) * 5, clamp(v / 1.6, 0, 1) * 0.9); f.light(426, 116, 110, 0.9 * clamp(v / 1.6, 0, 1), 1); }
    // the near hill he speaks from, dark against the water
    const ridge = (x) => 226 + 22 * clamp((x - 330) / 120, 0, 1) - 16 * Math.exp(-(((x - 392) / 70) ** 2)) + 60 * clamp((330 - x) / 170, 0, 1) ** 1.2;
    f.layer(A.knoll, 1, { x: -40, y: 180 });
    cast.lj = { person: 'jesus', scale: 2, x: 392, y: Math.round(A.knollRow(392)) + 5, dir: n === 22 || n === 24 ? 1 : -1, look: n === 21 && v > 4 ? 'down' : 'ahead', hand: n === 20 && v > 1 ? [8, -16] : n === 21 && v < 4 ? [8, -17] : n === 23 && v < 3.6 ? [6, -24] : n === 23 ? [8, -8] : n === 22 && v > 0.6 ? [8, -17] : null };
    cast.lp = { person: 'peter', scale: 2, x: 432, y: Math.round(A.knollRow(432)) + 6, dir: -1, look: 'down' };
    f.light(392, 200, 70, 0.6, 1);
    D.drawCast(f, s, A.mem, cast, { lj: 392, lp: 432 }, { fade: 1, wind: 1 });
  }

  // ---------------------------------------------------------------- the tree
  const HILL = (x) => 214 - 26 * Math.exp(-(((x - 196) / 150) ** 2)) + 16 * clamp((x - 300) / 180, 0, 1);
  function paintTreePlace(k) {
    const far = k.layer(600, 110), mid = k.layer(600, 100), hillL = k.layer(600, 120);
    D.paintRange(far, { ridge: (x) => D.ridge(761, 70, 40, 90, 0.5)(x) - 30 * Math.exp(-(((x - 470) / 60) ** 2)), cols: [0xe4e0d4, 0xbcc8c8, 0x98b0b8, 0x7c98a8], foot: 0xf8f0c4, grain: 22, snow: 10, seed: 761 });
    D.paintRange(mid, { ridge: (x) => 40 + Math.sin(x / 60) * 13 + Math.sin(x / 21) * 2, cols: [0xe4e498, 0xbccc78, 0x94b060, 0x749858], foot: 0xf4f0ac, grain: 40, seed: 762 });
    const plough = (x, y) => x > 392 + Math.abs(y - HILL(x - 50) - 21) * 2.2 + (vnoise(x / 6, y / 3, 768) - 0.5) * 16 && y > HILL(x - 50) + 8 && y < HILL(x - 50) + 34 && x < 560;
    D.paintLand(hillL, { top: 150, line: (x) => HILL(x - 50), bottom: 272, seed: 763,
      cols: (x, y) => { const d = Math.hypot((x - 240) / 130, (y - 212) / 24); return d < 1 && vnoise(x / 17, y / 5, 764) < 0.62 ? [0x8cac54, 0x648c48, 0x48703f, 0x345638] : [0xf0f0a0, 0xc8d870, 0x98b854, 0x6c9448, 0x4c783f]; },
      marks: [['grass', 15, [0xf4f4ac, 0xa4c05c, 0x4c783f]], ['grass', 0.7, [0xfffce8, 0xf8e08c, 0x6c9448]]],
      over: (x, y) => (plough(x, y) ? (D.mod(y - HILL(x - 50), 5) < 2.4 ? 0x9c6c4c : 0x74504c) : D.trail(x, y, 244 - (x - 200) * 0.05 + Math.sin(x / 40) * 4, 4 * clamp((150 - Math.abs(x - 60)) / 60, 0, 1), [0xfcf0c0, 0xdcc48c], 765)) });
    const tree = D.paintPlant(k, 'oak', 766, 1.9, [0xfcf8a4, 0xdce468, 0xa8c84c, 0x749c40, 0x4c783c]);
    return { far, mid, hill: hillL, tree };
  }
  function bundle(P, x, y, kind) {                                     // a load: a sack, a bale, a stack of wood, a chest, a stone
    const C = [[0xf0d0a0, 0xc09c74, 0x8c6c5c], [0xd8886c, 0xa85c54, 0x743c48], [0xc89868, 0x8c6048, 0x5c3f3c], [0xb8b0b8, 0x88848c, 0x5c5868]][kind % 4];
    if (kind % 4 === 2) for (let i = 0; i < 12; i++) { const a = i % 4, b = Math.floor(i / 4); P.rect(x - 14 + b * 2, y - 4 - a * 4 - 2, 26, 3, C[(a + b) % 3]); }
    else P.ellipse(x, y - 9, 13, 10, (px, py) => C[clamp(Math.floor(((px - x) / 13 + (py - y + 9) / 10) * 0.9 + 1.2 + bayer(px, py) * 0.6), 0, 2)]);
    if (kind % 4 === 0) P.rect(x - 3, y - 21, 6, 4, C[1]);
    if (kind % 4 === 1) { P.rect(x - 1, y - 18, 2, 18, C[2]); P.rect(x - 13, y - 10, 26, 2, C[2]); }
  }
  function tree(f, s, A, t, v, n) {
    const T = A.tree, P = f.at(1), two = { scale: 2 }, cast = {}, J = 214, row = (x, d) => Math.round(HILL(x) + 10 + (d || 0));
    f.camera(0);
    D.shine(f, 354, n <= 27 ? 132 : 96, { r: 12, halo: 200, cols: [0xfffce0, 0xffe48c] });
    f.layer(T.far, 1, { x: -60, y: 86 }); f.layer(T.mid, 1, { x: -60, y: 128 });
    f.layer(T.hill, 1, { x: -50, y: 150 });
    D.windGrass(P, t, [0, 480, 210, 266], [0xfcfcb8, 0xa4c05c], { count: 90, seed: 767, on: (x, y) => y > HILL(x) + 6 && !(x > 318 && y < HILL(x) + 36) });
    D.place(f, T.tree, 170 + Math.round(Math.sin(t * 0.5)), HILL(170) + 9);
    f.light(J, 190, 130, n <= 27 ? 0.3 : 0.45, 1);
    if (n <= 27) {
      cast.tj = { ...two, person: 'jesus', x: J, y: row(J), dir: 1, look: n <= 26 ? 'up' : 'ahead', hand: n === 25 && v > 0.8 ? [6, -22] : n === 26 ? [5, -18] : n === 27 && v > 1 ? [8, -14] : null };
      [[254, 'son2'], [278, 'daughter'], [140, 'isaac'], [118, 'daughter2']].forEach(([x, w], i) => { if (n === 25 && v < 1.5 + i * 0.5) return; const k = n === 25 ? clamp((v - 1.5 - i * 0.5) / 0.8, 0, 1) : 1, near = n === 27 && i === 0; const px = near ? 244 : x; D.person(D.scaled(f.at(1, { reveal: k }), px, row(px, 3), 1.25), px, row(px, 3), { who: w, dir: x > J ? -1 : 1, pose: n >= 26 && !near ? 'sit' : 'stand', look: 'up', smile: true, hand: near ? [6, -16] : null, blink: (t + i * 1.3) % 4 < 0.12 }); });
      if (n === 25) cast.wise = { ...two, person: 'nahor', turban: [0xfcf4e0, 0xd0c0a8], x: v > 1 ? 440 : 396, y: row(420, 6), dir: 1, look: 'down', held: (Q, x, y) => { Q.rect(x - 5, y - 3, 11, 6, 0xf4e4c0); Q.rect(x - 7, y - 4, 3, 8, 0xb08860); Q.rect(x + 5, y - 4, 3, 8, 0xb08860); } };
    } else {
      cast.tj = { ...two, person: 'jesus', x: J, y: row(J), dir: n === 28 ? 1 : n === 29 ? 1 : -1, hand: n === 28 ? [9, -17] : n === 29 && v > 1 ? [8, -13] : [7, -14], smile: true };
      // they come up from both sides bent under their loads, and put them down
      const load = [[262, 520, 'jabal', 0], [304, 560, 'hagar', 1], [142, -30, 'noah', 2], [104, -70, 'tubalcain', 3], [70, -110, 'adah', 0]];
      const downs = [];
      load.forEach(([x, from, w, kind], i) => {
        const arrive = 2.2 + i * 0.55, there = n > 28 || v > arrive + 1.4, put = there;
        cast[`l${i}`] = { ...two, person: w, x: n === 28 && v < 0.3 + i * 0.1 ? from : n === 30 ? x + (x > J ? 20 : -14) : x, y: row(x, 6 + (i % 3) * 5), dir: x > J ? -1 : 1, look: put ? 'up' : 'down', pose: put && n < 30 && i % 2 ? 'sit' : 'stand', smile: put, hand: n === 30 && i % 2 === 0 ? [7, -20] : put ? null : [2, -21], z: 100 + i };
        if (!put) cast[`l${i}`].held = (Q, hx, hy, d) => bundle(Q, hx - d * 12, hy + 6, kind); else downs.push([x + (x > J ? 34 : -30), row(x, 12 + (i % 3) * 5), kind]);
      });
      D.drawCast(f, s, A.mem, cast, { tj: J, wise: 396, l0: 520, l1: 560, l2: -30, l3: -70, l4: -110 }, { fade: 0.8, walk: (key) => ({ pace: key[0] === 'l' ? 62 : 40, max: 5.2 }) });
      downs.forEach(([x, y, kind]) => { P.shadow(x, y, 10, 14); bundle(P, x, y, kind); });
      if (n >= 29) {
        // two oxen under one yoke, at the plough
        const k = n === 29 ? clamp(v / 1.4, 0, 1) : 1, x = Math.round(418 + (n === 30 ? Math.sin(t * 0.25) * 14 : 0)), y = row(400, 10), Q = { reveal: k };
        D.drawBeast(f, A.cows, x + 4, y - 5, { dir: 1, pose: D.gait(t, true), show: k }); D.drawBeast(f, A.cows, x, y, { dir: 1, pose: D.gait(t + 0.3, true), show: k });
        const Y = f.at(1, Q); Y.rect(x + 9, y - 22, 4, 14, 0x8c5c44); Y.rect(x + 7, y - 24, 12, 4, 0xc89060); Y.line(x - 40, y - 7, x + 9, y - 14, 0x8c5c44, 2); Y.line(x - 40, y - 18, x - 34, y + 1, 0x6c4438, 2);
      }
    }
    if (n <= 27) D.drawCast(f, s, A.mem, cast, { tj: J, wise: 396 }, { fade: 0.8 });
  }

  D.scene({
    id: 'rest',
    textArea: 'top',
    verses: {
      '11:1': 'A white town goes up in steps from the blue water. Jesus climbs into it to teach.',
      '11:2': 'A fortress on a black rock at sunset; far down inside the rock, in one small lit cell, John hears from two of his disciples.',
      '11:3': 'He sends them out with a question. They go off along the top of the rock, and he stands alone below.',
      '11:4': 'They find Jesus on the steps, among people waiting. He turns to them.',
      '11:5': 'Step by step up the town: a blind man sees, a lame man stands, a leper is clean, a deaf man hears, a dead girl sits up, and a poor woman is told good news.',
      '11:6': 'The two go back down the steps toward John.',
      '11:7': 'Out through tall reeds bending in the wind, the Jordan, and the bank where the people went out to see him.',
      '11:8': 'A king’s house shines over the water, and men in soft purple walk before it.',
      '11:9': 'It is gone. One man in camel’s hair stands on the bank.',
      '11:10': 'A path of light runs from his feet across the river.',
      '11:11': 'The light grows wide about him; beside him a little child looks up, brighter still.',
      '11:12': 'The sky darkens and the reeds lie over; horsemen go by at a gallop with their arms up.',
      '11:13': 'The old prophets stand up faintly on either side of him, pointing the same way.',
      '11:14': 'Elias: horses and a chariot of fire go over the river and burn in the water.',
      '11:15': 'On the white steps Jesus lifts his hand: let him hear.',
      '11:16': 'Children sit in the market on the steps, calling across to other children.',
      '11:17': 'They pipe and dance, and the others will not; they mourn, and the others will not.',
      '11:18': 'John kneels in his cell. Above him on the rock men shake their heads.',
      '11:19': 'Jesus eats by lamplight on the steps with publicans and sinners, and two men point at him from above.',
      '11:20': 'Moonlight on the lake from high up. He looks down on the lit towns along its shore.',
      '11:21': 'Woe to Chorazin, and its lights go out; woe to Bethsaida, and its lights go out.',
      '11:22': 'Far over the hills, two small lights show where Tyre and Sidon are.',
      '11:23': 'Capernaum shines up as if to heaven; then it goes dark, and sinks into the shadow of its own hill.',
      '11:24': 'Beyond the black lake a red fire burns, where Sodom was.',
      '11:25': 'Sunrise under a great tree. A learned man goes off with his scroll, and children come. Jesus looks up and gives thanks.',
      '11:26': 'The children sit down round him in the grass.',
      '11:27': 'He holds out his hand to the smallest, who takes it.',
      '11:28': 'Come unto me. From both sides people climb the hill, bent under sacks and bales and wood, and put them down under the tree.',
      '11:29': 'They rest in the shade. Two oxen draw together under one yoke.',
      '11:30': 'The people stand up straight; the loads stay where they lie.',
    },
    setup(k) {
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 771, [0xffffff, 0xf8f4f0, 0xdce4ec, 0xb8c8dc], 0.42);
      const knollRow = (x) => 236 - 24 * Math.exp(-(((x - 412) / 78) ** 2)) + 50 * clamp((330 - x) / 120, 0, 1), knoll = k.layer(560, 90);
      D.paintLand(knoll, { top: 180, line: (x) => knollRow(x - 40), bottom: 290, seed: 772, cols: [0x7c9c94, 0x4c706c, 0x2c4c50, 0x1c343c], marks: [['grass', 16, [0xb0ccb4, 0x54786c, 0x1c343c]], ['stone', 0.8, [0xb8c4cc, 0x6c7c8c, 0x3c4c5c]]] });
      return { mem: {}, rock: paintRock(k), steps: paintSteps(k), reeds: paintReeds(k), lake: paintLake(k), tree: paintTreePlace(k), cloud, knoll, knollRow, boat: D.paintBoat(k, 46, true),
        cows: D.beasts(k, 'cow', [0xf4d0a0, 0xc89868, 0x9c6c4c, 0x6c4840, 0x442f34], 1), stars: D.makeStars(170, 520, 110) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { rock: 180, steps: 172, reeds: 136, lake: 108, tree: 160 }[where], 2);
      f.haze = 0.09; f.wash = 0.5;
      ({ rock, steps, reeds, lake, tree })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, n = A.n;
      if (A.where === 'rock') { for (let y = 90; y < 228; y++) { const cx = 292 - (y - 100) * 0.22 - Math.max(0, y - 180) * 0.4, half = 4 + Math.max(0, y - 176) * 0.5; for (let x = Math.round(cx - half); x <= cx + half; x++) if ((1 - Math.abs(x - cx) / (half + 1)) * 0.8 > bayer(x, y)) f.add(x, y, 0.3, 0.22, 0.12); } }
      if (A.where === 'reeds') {
        if (n === 12) for (let i = 0; i < 50; i++) f.blend(D.mod(h2(i, 781) * 520 + t * (140 + h2(i, 782) * 80), 520) - 10, 60 + h2(i, 783) * 190 + Math.sin(t * 3 + i) * 5, i % 2 ? 0xc8b48c : 0x8c8468, 0.8);
        if (n === 14 && A.trail) D.particles(t, 0.02, 1.4, (i, age, u) => f.add(A.trail[0] - 14 - age * 34 + (h2(i, 784) - 0.5) * 16, A.trail[1] - 14 + (h2(i, 785) - 0.5) * 22 + age * 8, 1 - u, 0.55 * (1 - u), 0.14 * (1 - u)));
        else if (n !== 12) for (let i = 0; i < 18; i++) f.add(D.mod(h2(i, 786) * 480 + Math.sin(t * 0.4 + i) * 20, 480), 80 + h2(i, 787) * 130 + Math.sin(t * 0.7 + i * 2) * 8, 0.4, 0.36, 0.16);
      }
      if (A.where === 'lake' && n >= 22) D.haze(f, t, 96, 150, 0x4c4460, 0.6, 0.1);
      if (A.where === 'tree') {
        for (const [x, sp] of [[112, 20], [186, 28], [246, 22]]) D.shaft(f, t, x, 236, 0.55, { spread: sp, lean: 110, color: 0xfffcc8 });
        for (let i = 0; i < 30; i++) { const u = D.mod(h2(i, 788) + t * 0.03, 1); f.add(60 + h2(i, 789) * 300 + Math.sin(t * 0.5 + i) * 10, 240 - u * 110, 0.5 * Math.sin(u * 3.1), 0.46 * Math.sin(u * 3.1), 0.2 * Math.sin(u * 3.1)); }
      }
    },
  });
})(globalThis.Diorama);
