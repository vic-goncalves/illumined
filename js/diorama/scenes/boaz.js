// Ruth 2. Ruth goes out to pick up what the reapers leave, and happens on the field of Boaz. He asks whose she is,
// tells her to stay by his young women, and at mealtime hands her roasted grain. He has his men drop handfuls on
// purpose. By evening she has an ephah of barley, and Naomi learns whose field it was.
// Its own: a wall of standing barley as high as the people, filling the frame, and cut back through the day until
// only stubble and sheaves are left under an empty sky. Deep blue noon over straw; one meal in the black shade of
// a reapers' booth, looking out at the glare; and a heap of grain by a lamp.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, bayer } = D;
  const placeOf = (n) => (n <= 2 || (n >= 18 && n <= 22) ? 'home' : n === 14 ? 'booth' : 'field');
  const SKIES = {
    first: { cols: [0x5870a4, 0x8c98bc, 0xc8b4bc, 0xf0ccb0, 0xfce0b0], amb: [0.8, 0.74, 0.76] },
    morn: { cols: [0x3c80c4, 0x64a0d4, 0x94c0dc, 0xc4dcdc, 0xe8ecd4], amb: [1.08, 1.02, 0.92] },
    noon: { cols: [0x2868b8, 0x4484c8, 0x6ca4d8, 0x9cc4e0, 0xc8dce0], amb: [1.14, 1.08, 0.96] },
    eve: { cols: [0x443c74, 0x84608c, 0xd08878, 0xf8b468, 0xffd484], amb: [0.92, 0.76, 0.68] },
    lamp: { cols: [0x141830, 0x1c203c, 0x282848, 0x383454, 0x4c4060], amb: [0.44, 0.4, 0.5] },
    last: { cols: [0x4c84b8, 0x7ca8c8, 0xb0c8cc, 0xe0dcc0, 0xf4e4b4], amb: [1.02, 0.96, 0.86] },
  };
  const skyOf = (n) => (n <= 2 ? 'first' : n <= 7 ? 'morn' : n <= 16 ? 'noon' : n === 17 ? 'eve' : n <= 22 ? 'lamp' : 'last');

  // ================================================================ the field of Boaz (2:3-13, 15-17, 23)
  const SLABS = 6, SW = 92, SX = 40;
  function paintField(k) {
    const land = k.layer(560, 270), slabs = [];
    D.paintRange(land, { ridge: (x) => 126 - Math.exp(-(((x - 430) / 120) ** 2)) * 30 + vnoise(x / 26, 0, 3901) * 9, cols: [0xa8b4bc, 0x8c9cac, 0x74869c, 0x60728a], foot: 0xc8ccc4, grain: 26, light: -1, seed: 3902 });
    D.paintLand(land, { top: 0, line: 150, seed: 3903, cols: [0xecd49c, 0xe0c484, 0xd0b070, 0xbc9a5e, 0xa4844e], marks: [['clod', 3, [0xdcc08c, 0xa88858, 0x786040]]] });
    for (let i = 0; i < 1500; i++) { const p = h2(i, 11), y = 153 + p * 116, x = h2(i, 12) * 560, h = 2 + p * 6; land.line(x, y, x + (h2(i, 13) - 0.5) * 2, y - h, i % 3 ? 0xf8e4a8 : 0x9c7c48, 1); } // stubble
    for (let s = 0; s < SLABS; s++) { // the standing barley, a slab at a time so that it can be cut
      const L = k.layer(SW + 24, 130);
      for (let r = 0; r < 9; r++) { const base = 78 + r * 6, tall = 50 + r * 1.5, shade = r / 8;
        for (let x = 6; x < SW + 14; x++) { const wx = s * SW + x, h = tall + (h2(wx, r * 7 + 3) - 0.5) * 13, lean = 3 + vnoise(wx / 20, r, 3904) * 5; if (h2(wx, r) > 0.86) continue;
          for (let j = 0; j < h; j++) { const u = j / h, c = u > 0.8 ? mixc(0xfce698, 0xe8b850, h2(wx, r + 40) * 0.8) : mixc(0x9c7438, 0xdcb050, u * 0.8 + shade * 0.15 + (h2(wx, r + 9) - 0.5) * 0.35); L.put(x + u * u * lean, base - j, c); }
          if (h2(wx, r + 20) > 0.45) L.line(x + lean, base - h, x + lean + 3, base - h - 5, 0xfff4c0, 1); } }
      slabs.push(L);
    }
    return { land, slabs };
  }
  function sheaf(P, x, y, k) { // tied at the waist
    for (let i = -7; i <= 7; i++) { const u = i / 7; P.line(x + u * 11 * k, y, x + u * 3 * k, y - 15 * k, i % 3 ? 0xd4a448 : 0xa87c38, 2); P.line(x + u * 3 * k, y - 15 * k, x + u * 14 * k, y - (36 - u * u * 9) * k, i % 2 ? 0xf0cc70 : 0xe0b450, 2); P.rect(x + u * 14 * k - 1, y - (39 - u * u * 9 - (i % 2) * 2) * k, 2, 4, 0xfff0b0); }
    P.rect(x - 4 * k, y - 17 * k, 8 * k, 3, 0x8c5c34);
  }
  function jars(P) { for (const [x, y, r] of [[36, 214, 11], [62, 220, 13]]) { P.ellipse(x, y - r, r, r * 1.2, (px, py) => (px < x - r * 0.3 ? 0xd89464 : px < x + r * 0.4 ? 0xb87048 : 0x844c38)); P.rect(x - 4, y - r * 2.6, 9, 6, 0xc88054); P.rect(x - 6, y - r * 2.7, 13, 3, 0xe4a878); } }
  function field(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, n === 17 ? 90 : n <= 7 ? 110 : 250, n === 17 ? 118 : n <= 7 ? 40 : 18, { r: n === 17 ? 17 : 12, halo: 110, cols: n === 17 ? [0xffe4a0, 0xffa858] : undefined });
    f.layer(A.field.land, 1, { x: -40 });
    const cut = s.track('cut', n === 3 ? 1.4 : n <= 13 ? 2 : n <= 16 ? 3 : n === 17 ? 5 : 6, 5), P = f.at(1), sway = Math.round(Math.sin(t * 0.9) * 1.4);
    for (const [i, x, y] of [[0, 104, 190], [1, 164, 186], [2, 236, 188], [3, 330, 186], [4, 410, 190], [5, 456, 206]]) { const k = clamp(cut - i - 0.4, 0, 1); if (k > 0.02) sheaf(f.at(1, { reveal: k }), x, y, 1); }
    for (let i = SLABS - 1; i >= 0; i--) { const r = clamp(i + 1 - cut, 0, 1); if (r > 0.02) f.layer(A.field.slabs[i], 1, { x: -SX + 14 + i * SW + sway, y: 84, reveal: r }); }
    // the booth's edge and the water jars, where the men have drawn (2:9)
    jars(P); if (n === 9) f.light(50, 200, 60, 0.45, 1);
    const edge = -SX + 20 + cut * SW, wheat = n === 23, c = {}, S = 3;
    const men = ['shem', 'jabal', 'lot', 'cainan'], girls = ['daughter', 'milcah', 'joanna'];
    D.drawCrowd(f, s, A.mem, 'reapers', 7, (i) => {
      if (n === 17) return i > 4 ? { x: 30 + (i - 5) * 26, y: 176, scale: 1, who: men[i - 5], dir: -1, pose: 'walk' } : null;
      const man = i < 4, hail = n === 4 && v > 1.6, x = man ? Math.min(456, edge + 8 + i * 27) : edge - 26 - (i - 4) * 33, y = man ? 206 + (i % 2) * 8 : 200 + (i % 2) * 6;
      return { who: man ? men[i] : girls[i - 4], x: Math.round(wheat ? 170 + i * 42 : x), y, scale: 2, dir: hail || (n === 15 && man) ? -1 : 1, pose: hail || (n === 15 && man) || wheat ? 'stand' : 'work', look: hail || n === 15 ? 'ahead' : 'down', hand: hail && i % 2 === 0 ? [7, -18] : null, hold: wheat && !man ? 'sack' : null };
    }, { dur: 3 });
    const with2 = n >= 8 && n <= 13;
    c.ruth = { x: n === 3 ? 134 : n <= 7 ? 122 : with2 ? 288 : n === 15 ? 150 : n === 16 ? 214 : n === 17 ? 236 : 116, y: with2 ? 252 : n <= 7 ? 236 : 246, scale: with2 || n === 17 ? 4 : S, dir: with2 ? -1 : 1, pose: n === 10 ? 'kneel' : n === 17 ? 'kneel' : (n === 3 && v > 1.6) || n === 4 || n === 5 || n === 16 ? 'work' : 'stand', look: with2 && n !== 13 && n !== 9 ? 'down' : n <= 5 || n === 16 || n === 17 ? 'down' : 'ahead', smile: n === 13 || n === 23, hold: n === 23 ? 'sack' : null, hand: { 7: [7, -14], 10: [6, -4], 13: [4, -15], 17: [8, v % 1.2 < 0.5 ? -21 : -8] }[n] || null };
    if (n >= 4 && n <= 16) c.boaz = { x: n === 4 ? 196 : n <= 7 ? 232 : with2 ? 192 : 330, y: with2 ? 250 : 246, scale: 4, dir: n === 4 || with2 || (n === 15) ? 1 : n === 16 ? -1 : -1, look: 'ahead', smile: n === 4 || n === 12 || n === 16, hold: n === 4 ? 'staff' : null, hand: { 5: [9, -15], 8: [7, -11], 9: [9, -19], 11: [4, -15], 12: [7, -23], 15: [9, -15] }[n] || null };
    if (n === 4) c.boaz.dir = 1;
    if (n >= 5 && n <= 7) c.steward = { person: 'jared', x: 306, y: 244, scale: 4, dir: -1, hand: n === 6 ? [9, -15] : n === 7 ? [7, -19] : null, look: n === 5 ? 'down' : 'ahead' };
    if (n === 9) c.boaz.dir = -1;
    if (n === 23) c.maid = { person: 'daughter', x: 72, y: 250, scale: 3, dir: 1, hold: 'sack' };
    D.drawCast(f, s, A.mem, c, { ruth: 10, boaz: 20, steward: 350, maid: 30 }, { walk: () => ({ pace: 75, max: 2.6 }), fade: 1, wind: 0.4 });
    // the handfuls let fall on purpose (2:16), and what she beats out (2:17)
    const drop = s.track('drop', n === 16 ? 1 : 0, 2); if (drop > 0.02) { const H = f.at(1, { reveal: drop }); for (let i = 0; i < 9; i++) { const x = 238 + i * 19, y = 244 + (i % 3) * 7; for (let j = 0; j < 5; j++) H.line(x + j * 2, y + j % 2, x + 14 + j, y - 4 + j, j % 2 ? 0xe0b048 : 0xfff0a8, 1); } }
    const heap = s.track('heap', n === 17 ? 1 : 0, 3); if (heap > 0.02) { const H = f.at(1), w = 34 * heap, x = 300; H.ellipse(x, 252, 52, 7, 0x9c5444); H.ellipse(x, 251, 48, 5, 0xc07058); for (let y = 0; y < 22 * heap; y++) { const hw = w * (1 - y / (22 * heap + 1)); for (let d = -hw; d < hw; d++) H.put(x + d, 251 - y, h2(d | 0, y) > 0.6 ? 0xfff0b0 : d < 0 ? 0xf0cc70 : 0xc89848); } }
    if (n === 12) { f.light(288, 190, 110, 0.6, 1); }
    A.dust = n === 17 ? 1 : 0.3;
  }

  // ================================================================ mealtime, in the shade of the booth (2:14)
  function paintBooth(k) {
    const back = k.layer(520, 270), front = k.layer(520, 270);
    D.paintLand(back, { top: 0, line: 128, seed: 3910, cols: [0xfcecb0, 0xf4dc98, 0xe8c880, 0xd8b46c, 0xc49c5c], marks: [['grass', 16, [0xfff8d0, 0xe4bc60, 0xb88840]]] });
    for (let i = 0; i < 900; i++) { const x = h2(i, 14) * 520, y = 156 + h2(i, 15) * 14, h = 22 + h2(i, 16) * 16; back.line(x, y, x + 3, y - h, i % 2 ? 0xe8bc58 : 0xf8dc88, 1); }
    // shade: floor, poles, a roof of cut branches with light coming through it
    for (let y = 186; y < 270; y++) for (let x = 0; x < 520; x++) if (y > 190 + Math.sin(x / 40) * 4 + bayer(x, y) * 4) { const spot = vnoise(x / 5, y / 2, 3911) > 0.84; front.put(x, y, spot ? 0xb48c70 : mixc(0x74586c, 0x4c3c54, (y - 190) / 80)); }
    for (const [x, w] of [[34, 13], [262, 8], [474, 14]]) for (let y = 60; y < 206 + w; y++) for (let d = 0; d < w; d++) front.put(x + d + Math.sin(y / 24 + x) * 3, y, d < 2 ? 0x9c7458 : d < w * 0.6 ? 0x5c4048 : 0x3c2c3c);
    for (let x = 0; x < 520; x++) { const low = 78 + vnoise(x / 9, 0, 3912) * 16; for (let y = 0; y < low; y++) { front.put(x, y, mixc(0x2c3438, 0x445044, y / 90 + (bayer(x, y) - 0.5) * 0.2)); } }
    for (let i = 0; i < 1500; i++) { const y = h2(i, 24) * 82, x = h2(i, 23) * 520, a = 5 + h2(i, 25) * 8, d = h2(i, 26) > 0.5 ? 1 : -1; front.line(x, y, x + a * d, y + 3 + h2(i, 27) * 5, i % 9 === 0 ? 0x7c8860 : i % 3 ? 0x3c4840 : 0x54624c, i % 4 ? 1 : 2); }
    for (let i = 0; i < 260; i++) { const x = h2(i, 17) * 520, y = 70 + h2(i, 18) * 18, a = (h2(i, 19) - 0.5) * 12; front.line(x, y, x + a, y + 6 + h2(i, 20) * 10, i % 3 ? 0x4c5848 : 0x8c9464, 2); }
    return { back, front };
  }
  function booth(f, s, A, t, v) {
    f.camera(0); D.overcast(f); f.layer(A.booth.back, 1, { x: -20 }); f.layer(A.booth.front, 1, { x: -20 });
    const P = f.at(1), give = v > 1.2;
    // bread on a cloth, a bowl of vinegar, a pan of roasted barley
    P.ellipse(256, 243, 62, 11, 0xb0584c); P.ellipse(256, 242, 57, 9, 0xd88c6c); for (const [x, y] of [[226, 240], [240, 245], [234, 236]]) { P.ellipse(x, y, 11, 4, 0xb87c44); P.ellipse(x - 1, y - 1, 9, 3, 0xf0c884); } P.ellipse(276, 239, 11, 5, 0x6c4034); P.ellipse(276, 237, 9, 3, 0x8c2c40); P.ellipse(296, 245, 10, 4, 0x4c3430); P.ellipse(296, 243, 8, 3, 0xf0cc70);
    const c = { mboaz: { person: 'boaz', x: 172, y: 244, scale: 4, dir: 1, pose: 'sit', smile: true, hand: give ? [15, -11] : [8, -7] }, mruth: { person: 'ruth', x: 340, y: 246, scale: 4, dir: -1, pose: 'sit', smile: v > 3, look: v < 2 ? 'down' : 'ahead', hand: v > 3.2 ? [5, -14] : give ? [12, -10] : null } };
    for (const [i, [w, x, y]] of [['lot', 92, 236], ['milcah', 404, 232], ['shem', 122, 258], ['joanna', 436, 252]].entries()) c[`eat${i}`] = { person: w, x, y, scale: i > 1 ? 4 : 3, dir: x < 240 ? 1 : -1, pose: 'sit', hand: (t + i * 1.3) % 4 < 1.6 ? [4, -14] : [6, -6] };
    D.drawCast(f, s, A.mem, c, { mboaz: 172, mruth: 340, eat0: 92, eat1: 404, eat2: 122, eat3: 436 }, { wind: 0.3 });
    f.light(256, 200, 190, 0.6, 1); A.dust = 0.5;
  }

  // ================================================================ Naomi's house (2:1-2, 18-22)
  function paintHome(k) {
    const L = k.layer(480, 270);
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const dx = (x - 392) / 42; if (y > 82 && y < 214 && Math.abs(dx) < 1 && y > 82 + dx * dx * dx * dx * 22) continue; // the open door
      if (y > 210) { L.put(x, y, mixc(0xb48c68, 0x7c5c50, (y - 210) / 60 + (vnoise(x / 26, y / 5, 3921) - 0.5) * 0.4)); continue; }
      if (y < 26) { L.put(x, y, y > 22 ? 0x4c3430 : (x + y) % 44 < 12 ? 0x8c6448 : (x % 5 ? 0x5c4438 : 0x745840)); continue; }
      L.put(x, y, mixc(0xe4bc90, 0xa87860, clamp(vnoise(x / 34, y / 22, 3920) * 0.7 + (y > 180 ? (y - 180) / 60 : 0) + (bayer(x, y) - 0.5) * 0.12, 0, 1)));
    }
    for (const [x, y] of [[74, 118], [122, 118]]) { for (let j = 0; j < 34; j++) for (let i = 0; i < 32; i++) if (j > 10 || Math.hypot(i - 16, j - 12) < 14) L.put(x + i, y + j, j > 31 ? 0xf0cca0 : i < 5 ? 0x6c4840 : 0x8c6050); L.ellipse(x + 16, y + 23, 8, 8, x < 100 ? 0xc07850 : 0x9c5c44); L.rect(x + 12, y + 12, 8, 4, 0xe0a070); } // niches with a jar in each
    L.rect(26, 206, 148, 8, 0xc89c78); L.rect(26, 214, 148, 20, 0x94684f); for (let x = 30; x < 170; x++) for (let y = 200; y < 207; y++) L.put(x, y, x % 16 < 8 ? 0x5c7080 : 0xc8a478); // a plastered bench and a rug
    return L;
  }
  function home(f, s, A, t, v, n) {
    const day = n <= 2; f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, day ? 0 : 0.8); f.layer(A.out, 0.98, { x: 330, y: 150 }); f.layer(A.home, 1);
    const P = f.at(1), lit = s.track('lamp', day ? 0 : 1, 1.5);
    P.rect(208, 176, 6, 62, 0x6c4836); P.ellipse(211, 176, 12, 4, 0xc08058); if (lit > 0.02) { D.fire(P.as('lamp'), t, 214, 173, 2, 11 * lit, lit); f.light(214, 160, 230 * lit, 1.05 * lit, 1); }
    if (day) { f.light(392, 150, 200, 0.8, 1); }
    // the man himself, seen far off through the door on his land (2:1)
    const far = s.track('kin', n === 1 ? 1 : 0, 1.5); if (far > 0.05) { D.person(D.scaled(f.at(1, { reveal: far }), 396, 206, 2), 396, 206, { who: 'boaz', figure: 'vision', dir: -1, hold: 'staff' }); }
    const c = { hnaomi: { person: 'naomi', x: 120, y: n === 18 || n === 19 || n === 20 ? 250 : 210, z: 1, scale: 4, dir: 1, pose: n === 18 || n === 19 || n === 20 ? 'stand' : 'sit', smile: n >= 20, look: n === 20 ? 'up' : n === 18 ? 'down' : 'ahead', hand: { 2: [8, -13], 18: [7, -8], 19: [9, -15], 20: [6, -23], 22: [8, -12] }[n] || null },
      hruth: { person: 'ruth', x: n === 1 ? 250 : n === 2 ? (v > 2.4 ? 330 : 270) : 316, y: 252, scale: 4, dir: n === 2 && v > 2.4 ? 1 : -1, smile: n === 19 || n === 21, pose: n === 18 && v > 2 ? 'kneel' : n >= 21 ? 'sit' : 'stand', look: n === 1 || (n === 18 && v > 2) ? 'down' : 'ahead', hold: n === 18 && v < 2 ? 'sack' : null, hand: { 2: v < 2.4 ? [6, -13] : null, 18: v > 2 ? [8, -5] : null, 19: [4, -15], 21: [9, -14] }[n] || null } };
    const heap = s.track('ephah', n > 18 || (n === 18 && v > 1.6) ? 1 : 0, 2);
    if (heap > 0.02) { P.ellipse(238, 256, 46, 7, 0x8c4c40); for (let y = 0; y < 26 * heap; y++) { const hw = 38 * (1 - y / (26 * heap + 1)); for (let d = -hw; d < hw; d++) P.put(238 + d, 255 - y, h2(d | 0, y) > 0.6 ? 0xfff0b0 : d < 0 ? 0xf0cc70 : 0xc89848); } }
    D.drawCast(f, s, A.mem, c, { hnaomi: 120, hruth: n <= 2 ? 250 : 380 }, { walk: () => ({ pace: 60, max: 2 }), fade: 1, wind: 0.2 });
    A.dust = 0;
  }

  D.scene({
    id: 'boaz',
    textArea: 'top',
    verses: {
      '2:1': 'Through the door of Naomi’s house a man can be seen far off on his land: Boaz, her husband’s kinsman.',
      '2:2': 'Let me go and glean, says Ruth, and turns to the door. Go, my daughter.',
      '2:3': 'She stoops in the stubble behind the reapers, under a wall of standing barley. By chance it is the field of Boaz.',
      '2:4': 'Boaz comes from Beth-lehem: the LORD be with you. The reapers straighten and answer: the LORD bless you.',
      '2:5': 'He points across the stubble and asks his steward: whose young woman is this?',
      '2:6': 'The Moabite, says the steward, who came back with Naomi.',
      '2:7': 'She asked to glean among the sheaves, and has been on her feet since morning.',
      '2:8': 'Boaz goes to her: do not glean in another field; stay here by my young women.',
      '2:9': 'He points to the jars: when you are thirsty, drink what the young men have drawn.',
      '2:10': 'Ruth bows to the ground: why have I found grace in your eyes, when I am a stranger?',
      '2:11': 'His hand on his heart: I have been told all you have done for your mother-in-law.',
      '2:12': 'He lifts his hand over her: a full reward from the LORD, under whose wings you have come to trust.',
      '2:13': 'She looks up at him: you have comforted me, and spoken kindly.',
      '2:14': 'In the shade of the booth Boaz reaches her roasted grain, and she eats until she is satisfied, with some left over.',
      '2:15': 'Ruth goes back to glean, and Boaz tells his young men: let her glean even among the sheaves.',
      '2:16': 'Handfuls of barley lie dropped on purpose along the ground in front of her.',
      '2:17': 'Evening, and the field is nearly bare. She beats out what she has gathered: about an ephah of barley.',
      '2:18': 'By lamplight she sets down her load, and grain pours out before Naomi.',
      '2:19': 'Where did you glean today? Blessed be the man who noticed you. His name, says Ruth, is Boaz.',
      '2:20': 'Naomi raises her hand and her eyes: blessed be he of the LORD. The man is our near kinsman.',
      '2:21': 'They sit down by the heap. He told me too, says Ruth, to stay by his young men until the harvest is done.',
      '2:22': 'It is good, my daughter, says Naomi, that you go out with his young women.',
      '2:23': 'The last of the grain is cut, barley and wheat; Ruth walks with the young women over bare fields.',
    },
    setup(k) {
      const out = k.layer(140, 80); D.paintLand(out, { top: 0, line: (x) => 24 + Math.sin(x / 20) * 4, seed: 3930, cols: [0xe8d08c, 0xd8bc74, 0xc0a05c, 0xa8884c], marks: [['grass', 12, [0xf8e4a0, 0xc09848, 0x88683c]]] });
      return { mem: {}, field: paintField(k), booth: paintBooth(k), home: paintHome(k), out, stars: D.makeStars(110, 520, 150) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { field: 150, booth: 140, home: 180 }[where], 3);
      f.haze = 0.08; f.wash = 0.45;
      ({ field, booth, home })[where](f, s, A, t, v, n);
      A.where = where;
    },
    post(f, s, A) {
      const t = s.now, k = A.dust; if (!k) return;
      D.particles(t, 0.16, 5, (i, age, u) => { const a = Math.sin(u * Math.PI) * 0.6 * k; f.add((h2(i, 21) * 500 + age * 14) % 480, 120 + h2(i, 22) * 120 + Math.sin(age + i) * 7, a, a * 0.85, a * 0.45); });
      if (A.where === 'booth') for (const x of [120, 230, 350]) D.shaft(f, t, x, 250, 0.35, { spread: 9, lean: 26, color: 0xffe8b0 });
    },
  });
})(globalThis.Diorama);
