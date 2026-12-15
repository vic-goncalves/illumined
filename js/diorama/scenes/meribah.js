// Numbers 20:1-21:3. At Kadesh in the desert of Zin Miriam dies and is buried. There is no water, and the
// people strive with Moses: why have you brought us to this evil place? Moses and Aaron fall on their faces
// at the tabernacle door, and the glory appears: take the rod, speak to the rock. Hear now, you rebels:
// Moses strikes the rock twice, and water comes out abundantly; but because they did not sanctify the LORD,
// they shall not bring the people into the land. Edom refuses them the king's highway and comes out with a
// strong hand. On mount Hor Aaron's garments are put on Eleazar, and Aaron dies on the top of the mount;
// the people mourn thirty days. Arad attacks; Israel vows a vow, and the place is called Hormah.
// Its own: water and stone. A sheer pale cliff over a dry wadi, struck twice, and the water running dark
// down the bed to the flocks; a red sandstone gorge shut by a gate; and the bare summit of Hor high over
// the whole plain, where a robe changes shoulders and the camp below is only dots.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, clamp, mixc, lerp } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const ref = (c) => (c.startsWith('21:') ? 30 + n_(c) : n_(c)); // 21:1-3 run on as 31-33
  const placeOf = (n) => (n <= 13 ? 'kadesh' : n <= 21 ? 'edom' : 'hor');

  const SKIES = {
    white: { cols: [0x8cacc8, 0xb4c4d0, 0xdcdcd0, 0xeee2c8, 0xf4e6cc], amb: [1.08, 1.02, 0.94] },
    glory: { cols: [0x8aa0c0, 0xb8c0cc, 0xe8dcc4, 0xf6e2bc, 0xfae8c4], amb: [1.1, 1.02, 0.9] },
    cold: { cols: [0x5a6a88, 0x7a8698, 0xa4a8ac, 0xbcbab4, 0xc8c2b8], amb: [0.82, 0.84, 0.9] },
    meribah: { cols: [0x4a5a8a, 0x7a7a9a, 0xc0988c, 0xe8b088, 0xf2c494], amb: [0.96, 0.84, 0.78] },
    rose: { cols: [0x6a94c8, 0x98b2d0, 0xd4cec8, 0xf0d2b8, 0xf6dcc4], amb: [1.04, 0.96, 0.9] },
    sunset: { cols: [0x3c4470, 0x6a5c80, 0xb87a7c, 0xe89a72, 0xf4b47a], amb: [0.92, 0.76, 0.7] },
    mourning: { cols: [0x2a2e44, 0x44465c, 0x6a6470, 0x8a7a78, 0x9a8a80], amb: [0.64, 0.62, 0.66] },
    plain: { cols: [0x6a98cc, 0x96b4d4, 0xccd6d8, 0xeae2cc, 0xf2e4c8], amb: [1.04, 1.0, 0.92] },
  };
  const skyOf = (n) => (n === 6 || n === 7 ? 'glory' : n === 12 ? 'cold' : n === 13 ? 'meribah' : n <= 11 ? 'white' : n <= 21 ? 'rose' : n <= 28 ? 'sunset' : n === 29 ? 'mourning' : 'plain');

  // ================================================================ Kadesh: the rock over the wadi (20:1-13)
  const KG = 170, ROCKX = 150, SPRING = [148, 160]; // where the water comes out of the rock
  const bed = (wy) => 150 + (wy - KG) * 1.6 + Math.sin(wy / 12) * 10; // the wadi bed running toward us
  function paintKadesh(k) {
    const W = 660, L = k.layer(W, 270);
    D.paintRange(L, { ridge: (x) => 140 + Math.sin(x / 50) * 6 + vnoise(x / 18, 0, 2001) * 8, cols: [0xe8d4b4, 0xd4bc98, 0xb89e80, 0x9a826c], foot: 0xece0c8, grain: 28, light: -1, seed: 2002 });
    D.paintLand(L, { top: 0, line: KG, seed: 2003, cols: [0xe6d6b8, 0xdcc8a6, 0xd0b894, 0xc4a884, 0xb89874], marks: [['stone', 5, [0xf0e4cc, 0xa89070, 0x7a6650]]],
      over: (x, wy, p) => { const d = Math.abs(x - bed(wy)), half = 4 + p * 26; return d < half ? (h2(x, wy) > 0.85 ? 0xc8b498 : 0xeee2ca) : d < half + 2 ? 0xb8a284 : null; } });
    // the rock: a sheer face of pale limestone, banded, with a cleft
    const rock = k.layer(240, 230);
    for (let y = 0; y < 230; y++) {
      const edge = 170 + Math.sin(y / 30) * 12 + vnoise(0, y / 9, 2004) * 18 - (y > 190 ? (y - 190) * 0.8 : 0);
      for (let x = 0; x < edge; x++) {
        const face = (edge - x) / 40, band = Math.floor((y + vnoise(x / 40, 0, 2005) * 6) / 11);
        let c = face < 0.12 ? 0xf6ead4 : face < 0.6 ? 0xe4d2b4 : band % 3 === 0 ? 0xc8b494 : band % 3 === 1 ? 0xd4c2a2 : 0xbca688;
        if (Math.abs(x - 138 - Math.sin(y / 14) * 4) < 2 && y > 90) c = 0x7a6852; // the cleft
        if ((y + band) % 11 === 0) c = mixc(c, 0x8a7660, 0.4);
        rock.put(x, y, c);
      }
    }
    // the camp across the wadi, and the tabernacle with the cloud over it
    const tents = [];
    for (let i = 0; i < 9; i++) tents.push({ L: D.paintTent(k, { w: 34 + (i % 3) * 10, h: 16, poles: 3, cols: [[0x8a6a52, 0x6a5040, 0x4a382e], [0x7a5a4a, 0x5a4236, 0x3e2e28], [0x9a7a5a, 0x7a5e46, 0x5a4434]][i % 3] }), x: 280 + i * 30 + Math.round(h2(i, 2006) * 14), y: 166 + (i % 3) * 6 });
    const tab = k.layer(70, 30);
    for (let x = 0; x < 70; x++) for (let y = 4; y < 30; y++) tab.put(x, y, x < 14 ? (Math.floor(x / 3) % 2 ? 0x6a3a7a : 0x3a4a9a) : y < 7 ? 0x5a5868 : 0x34323e);
    return { L, rock, tents: tents.sort((a, b) => a.y - b.y), tab };
  }
  function kadesh(f, s, A, t, v, n) {
    const cam = s.track('kcam', n === 6 || n === 7 ? 80 : n === 1 ? 20 : 0, 3);
    f.camera(cam);
    D.shine(f, 400 - cam, 30, { r: 11, halo: 70, veil: n === 12 ? 0.6 : 0 });
    f.layer(A.K.L, 1, { x: -40 });
    // the water out of the rock (20:11), running down the bed (20:11-13)
    const water = s.track('water', n >= 11 && !(n === 11 && v < 2.4) ? 1 : 0, 3);
    if (water > 0.01) {
      const P = f.at(1, { shadow: false });
      for (let wy = KG + 4; wy < 270; wy++) { const half = (3 + (wy - KG) * 0.18) * water, cx = bed(wy) - 40; for (let x = Math.round(cx - half); x <= cx + half; x++) P.put(x, wy, (wy + Math.floor(t * 10) + x) % 9 === 0 ? 0xe8f2f4 : mixc(0x8ab4c4, 0x4a7896, (wy - KG) / 100)); }
    }
    for (const tn of A.K.tents) D.place(f, tn.L, tn.x, tn.y);
    D.place(f, A.K.tab, 470, 172);
    D.pillar(f.at(1, { shadow: false }), t, 470, 70, 160, 10);
    // Miriam's cairn at the foot of the rock (20:1)
    const P = f.at(1);
    for (let i = 0; i < 12; i++) P.ellipse(232 + (i % 4) * 5 - Math.floor(i / 4) * -2, 200 - Math.floor(i / 4) * 3, 3, 2, i % 2 ? 0xc8b494 : 0xa89478);
    f.layer(A.K.rock, 1, { x: -20, y: -60 });
    if (water > 0.01) { const F = f.at(1, { shadow: false }).as('water'); for (let j = 0; j < 14; j++) { const u = j / 13, x = SPRING[0] - u * 12, y = SPRING[1] + u * u * 18; for (let d = -1; d <= 1; d++) F.put(x, y + d, (j + Math.floor(t * 12)) % 3 ? 0xd8ecf0 : 0x8ab4c4); } }
    if (n === 6 || n === 7) f.light(470, 170, 130, 1.1, 1);
    // the people: mourning, quarrelling, gathered before the rock, drinking
    const crowd = n >= 2 && n <= 5 ? 'angry' : n >= 10 && n <= 11 ? 'before' : n >= 11 ? 'drink' : null, C = f.at(1);
    if (crowd) for (let i = 0; i < 22; i++) {
      // a knot round Moses: an arc of people at every depth, nearer ones larger
      const a = (i / 22) * Math.PI * 0.9 + 0.15, ring = crowd === 'angry' ? [262, 214, 120, 34] : [200, 206, 150, 40];
      let x = ring[0] + Math.cos(a) * ring[2] + h2(i, 2010) * 10, y = Math.round(ring[1] + Math.sin(a) * ring[3] + h2(i, 2012) * 6);
      if (crowd === 'drink') { y = 186 + (i % 11) * 7; x = bed(y) - 40 + (i % 2 ? -22 - h2(i, 2011) * 20 : 22 + h2(i, 2011) * 20); }
      const hot = crowd === 'angry' && (i % 3 === 0) && Math.floor(t * 1.5 + i) % 2 === 0;
      D.person(y > 216 ? D.scaled(C, x, y, 2) : C, Math.round(x), y, { who: ['amram', 'jochebed', 'shem', 'wife', 'lot', 'milcah', 'nahor', 'bilhah', 'jabal', 'daughter', 'japheth'][i % 11], figure: 'crowd', dir: x < 260 && crowd !== 'drink' ? -1 : crowd === 'drink' ? (i % 2 ? 1 : -1) : -1, pose: crowd === 'drink' && i % 3 === 0 ? 'kneel' : hot ? 'raise' : 'stand', look: crowd === 'drink' ? 'down' : 'ahead', smile: crowd === 'drink' });
    }
    if (n >= 11) for (let i = 0; i < 5; i++) { const y = 200 + i * 12, x = Math.round(bed(y) - 40 + (i % 2 ? 18 : -18)); D.creature(D.scaled(f.at(1), x, y, 2), i % 2 ? 'goat' : 'sheep', x, y, { dir: i % 2 ? -1 : 1, pose: 'graze' }); }
    const at = {};
    const atRock = n >= 8 && n <= 13, atTab = n === 6 || n === 7;
    at.moses = { x: atTab ? 440 : atRock ? 176 : n === 1 ? 246 : 186, y: atTab ? 186 : 210, dir: atTab ? 1 : -1, scale: 2, hold: 'staff', pose: atTab || n === 1 ? 'kneel' : 'stand', look: atTab || n === 1 || n === 12 ? 'down' : n === 7 ? 'up' : 'ahead',
      hand: n === 10 ? [9, -14] : n === 11 ? (v < 0.8 || (v > 1.2 && v < 1.8) ? [4, -24] : v < 2.4 ? [10, -4] : null) : n === 8 ? null : n === 9 ? [6, -18] : null };
    if (n >= 2 && n <= 5) Object.assign(at.moses, { x: 236, dir: 1 });
    at.aaron = { x: atTab ? 420 : atRock ? 214 : n === 1 ? 222 : 266, y: atTab ? 188 : 214, dir: atTab ? 1 : -1, scale: 2, pose: atTab || n === 1 ? 'kneel' : 'stand', look: atTab || n === 1 || n === 12 ? 'down' : 'ahead' };
    if (n >= 2 && n <= 5) Object.assign(at.aaron, { x: 210, dir: 1 });
    D.drawCast(f, s, A.kMem, at, { moses: 186, aaron: 214 }, { walk: () => ({ pace: 50, max: 3 }), wind: 0.3 });
    if (n === 12) f.light(190, 180, 50, 0.3, 1);
    A.splash = n === 11 && v > 2.2 && v < 3.4;
  }

  // ================================================================ Edom: the king's highway shut (20:14-21)
  function paintEdom(k) {
    const L = k.layer(480, 270);
    for (const [i, cols] of [[0, [0xe8b0a0, 0xd08e80, 0xb07068, 0x8a5658]], [1, [0xe0987a, 0xc47862, 0xa05a4e, 0x7a4040]]]) {
      D.paintRange(L, { ridge: (x) => (i ? 70 : 40) + Math.abs(x - 300) * (i ? 0.3 : 0.12) + Math.sin(x / (i ? 30 : 50)) * 10 + vnoise(x / 12, i, 2020) * 12, cols, foot: i ? 0xb07a60 : 0xd8a490, grain: 16, strata: 6, light: 1, seed: 2021 + i });
    }
    D.paintLand(L, { top: 0, line: 176, seed: 2023, cols: [0xd8a888, 0xcc9878, 0xc08a6c, 0xb47c60, 0xa86e54], marks: [['stone', 6, [0xe8c0a0, 0x9a6a50, 0x6a4636]]],
      over: (x, wy, p) => D.trail(x, wy, 300 - (wy - 176) * 1.4, 4 + p * 26, [0xe8c8a8, 0xc8a080], 2024) });
    // the gate across the highway: two towers and a wall of red stone
    for (let x = 220; x < 380; x++) {
      const tower = x < 250 || x > 350, top = tower ? 112 : 128;
      for (let y = top; y < 178; y++) { const gate = x > 286 && x < 314 && y > 146; L.put(x, y, gate ? (y < 150 ? 0x5a3028 : 0x2a1814) : (y - top) % 6 === 0 || (x + Math.floor((y - top) / 6) * 5) % 12 === 0 ? 0x9a5c48 : y - top < 2 ? 0xe8b498 : x % 40 < 3 ? 0xa86a54 : 0xc88468); }
      if ((x - 220) % 8 < 4) for (let y = top - 4; y < top; y++) L.put(x, y, 0xc88468); // battlements
    }
    return L;
  }
  function edom(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 120, 26, { r: 10, halo: 60 });
    f.layer(A.E, 1);
    const army = s.track('army', n >= 20 ? 1 : 0, 4);
    const S = f.at(1);
    // Edom's soldiers on the walls (20:18-20) and pouring out across the road (20:20)
    for (let i = 0; i < 9; i++) { const x = 226 + i * 18; if (n >= 18) D.person(S, x, (x < 250 || x > 350 ? 112 : 128), { who: 'phichol', figure: 'crowd', dir: -1, hold: 'staff', blink: false }); }
    if (army > 0.01) for (let i = 0; i < 18; i++) { const x = Math.round(lerp(300, 200 + (i % 9) * 26, army)), y = Math.round(lerp(178, 188 + Math.floor(i / 9) * 16, army)); D.person(D.scaled(f.at(1, { reveal: army }), x, y, y > 196 ? 2 : 1), x, y, { who: i % 2 ? 'phichol' : 'lamech', figure: 'crowd', dir: -1, hold: 'staff', frame: t * 4 + i, pose: army < 0.98 ? 'walk' : 'stand' }); }
    const at = {};
    if (n >= 18 && n <= 20) at.king = { person: 'abimelech', cloth: [0xd86a4a, 0xa84a34, 0x7a3426], x: 300, y: 128, dir: -1, hand: n === 18 || n === 20 ? [8, -12] : null };
    const leaving = n === 21;
    at.m0 = { person: 'shem', x: leaving ? -40 : n === 14 ? 120 : 170, y: 236, dir: leaving ? -1 : 1, scale: 2, hand: n === 15 ? [7, -12] : n === 16 ? [6, -20] : n === 17 ? [9, -10] : n === 19 ? [8, -14] : null, pose: n === 16 ? 'kneel' : 'stand', look: n >= 18 && !leaving ? 'up' : 'ahead' };
    at.m1 = { person: 'japheth', x: leaving ? -70 : n === 14 ? 96 : 146, y: 242, dir: leaving ? -1 : 1, scale: 2, look: n >= 18 && !leaving ? 'up' : 'ahead', hand: n === 19 ? [7, -10] : null };
    D.drawCast(f, s, A.eMem, at, { king: 300, m0: 60, m1: 36 }, { walk: () => ({ pace: 40, max: 3 }), wind: 0.4 });
  }

  // ================================================================ mount Hor: the summit over the plain (20:22-29, 21:1-3)
  function paintHor(k) {
    const far = k.layer(520, 140);
    D.paintRange(far, { ridge: (x) => 40 + Math.max(0, 140 - x) * 0.3 + Math.sin(x / 40) * 6 + vnoise(x / 14, 0, 2030) * 10, cols: [0xd89a88, 0xbc7c70, 0x9a6060, 0x7a4a50], foot: 0xd8b8a8, grain: 14, light: 1, seed: 2031 });
    const plainL = k.layer(520, 270);
    D.paintLand(plainL, { top: 0, line: 110, seed: 2032, cols: [0xe0ccb0, 0xd8c0a0, 0xccb090, 0xc0a282, 0xb49474], marks: [['crack', 3, [0xece0cc, 0xb09a80, 0x8a7a66]]] });
    const tents = [];
    for (let i = 0; i < 40; i++) tents.push([180 + (i % 10) * 16 + h2(i, 2033) * 8, 130 + Math.floor(i / 10) * 7 + h2(i, 2034) * 4]);
    // the summit under our feet: bare red-grey rock, a dome falling away on both sides
    const top = k.layer(520, 110);
    for (let x = 0; x < 520; x++) { const edge = Math.round(30 + ((x - 300) / 220) ** 2 * 60 + vnoise(x / 9, 0, 2035) * 8); for (let y = Math.max(0, edge); y < 110; y++) { const d = y - edge, sh = clamp((x - 300) / 260, -1, 1); top.put(x, y, d < 1 ? 0xe0b8a4 : d < 4 ? 0xb07a68 : (y + Math.round(vnoise(x / 30, 0, 2036) * 6)) % 9 === 0 ? 0xa46e60 : mixc(0xd09a84, 0xa87666, clamp((sh + 1) / 2 + (D.bayer(x, y) - 0.5) * 0.2, 0, 1))); } }
    return { far, plainL, tents, top };
  }
  function hor(f, s, A, t, v, n) {
    f.camera(0);
    if (n === 29) D.overcast(f); else D.shine(f, n <= 28 ? 90 : 380, n <= 28 ? s.track('sunY', n === 22 ? 76 : n === 23 ? 88 : 100, 4) : 26, { r: 12, halo: 90, cols: n <= 28 ? [0xffc890, 0xf08c5c] : undefined });
    f.layer(A.H.far, 0.6, { x: -20, y: 0 });
    f.layer(A.H.plainL, 1, { x: -20 });
    const P = f.at(1);
    const camp = s.track('camp', n >= 22 ? 1 : 0, 3);
    for (const [x, y] of A.H.tents) { if (camp < h2(x, y)) continue; P.rect(x - 3, y - 2, 6, 2, 0x5a4434); P.put(x - 1, y - 3, 0x6a5040); P.put(x, y - 3, 0x6a5040); }
    // the people below: watching (20:27), mourning (20:29); Arad's raid and the vow (21:1-2); Hormah burning (21:3)
    const below = f.at(1);
    for (let i = 0; i < 30; i++) {
      const x = Math.round(170 + (i % 15) * 12 + h2(i, 2040) * 6), y = Math.round(158 + Math.floor(i / 15) * 6 + h2(i, 2041) * 3);
      if (n >= 27) { below.put(x, y - 1, [0xc87a5a, 0x6a7ac0, 0xe0d8c4, 0x8a9a6a][i % 4]); below.put(x, y - 2, n === 29 || n === 32 ? 0x3a2a24 : 0x8a5a44); if (n !== 29 && n !== 32) below.put(x, y - 3, 0x3a2a24); }
    }
    const raid = s.track('raid', n === 31 ? 1 : 0, 3);
    if (raid > 0.01) for (let i = 0; i < 16; i++) { const x = Math.round(lerp(40, 150, raid) + (i % 8) * 5), y = 150 + Math.floor(i / 8) * 6; below.put(x, y - 1, 0x2a1e1a); below.put(x, y - 2, 0x4a2e28); below.put(x, y - 3, 0x2a1e1a); }
    const burn = s.track('hormah', n === 33 ? 1 : 0, 4);
    if (burn > 0.01) for (const cx of [60, 96, 122]) { D.fire(P.as('fire'), t + cx, cx, 128, 3, 6 * burn, burn); }
    f.layer(A.H.top, 1, { x: -20, y: 160 });
    const up = n >= 25 && n <= 28, robe = s.track('robe', n >= 28 && !(n === 28 && v < 1.5) ? 1 : 0, 1.5);
    const at = {};
    if (up) {
      at.moses = { x: n === 25 || n === 26 ? 360 : 220, y: 226, dir: 1, scale: 3, hold: 'staff', look: n === 28 && v > 3 ? 'down' : 'ahead', pose: n === 28 && v > 3 ? 'kneel' : 'stand', hand: n === 26 ? [8, -12] : n === 28 && v < 1.5 ? [9, -6] : null };
      at.aaron = { x: n === 25 || n === 26 ? 410 : 290, y: 222, dir: -1, scale: 3, old: true, cloth: robe > 0.5 ? [0xf0ece0, 0xd8d0c0, 0xb0a898] : undefined, turban: robe > 0.5 ? null : [0xf0e8d8, 0x6a7ac0], pose: n === 28 && v > 3 ? 'lie' : 'stand', look: n === 27 ? 'down' : 'ahead' };
      at.eleazar = { x: n === 25 || n === 26 ? 450 : 330, y: 228, dir: -1, scale: 3, cloth: robe > 0.5 ? [0xe8d8a8, 0x6a7ac0, 0x4a5490] : undefined, turban: robe > 0.5 ? [0xf0e8d8, 0x6a7ac0] : null, look: n === 28 ? 'down' : 'ahead' };
    }
    D.drawCast(f, s, A.hMem, at, { moses: 520, aaron: 560, eleazar: 600 }, { walk: () => ({ pace: 34, max: 4 }), wind: 0.7, fade: 2.5 });
    // where Aaron lay, a cairn (20:29 on)
    if (n >= 29) { const C = f.at(1, { reveal: s.track('cairn', 1, 2) }); for (let i = 0; i < 10; i++) C.ellipse(282 + (i % 4) * 6, 224 - Math.floor(i / 4) * 4, 4, 3, i % 2 ? 0xb07a68 : 0x8a5a50); }
    A.smoke = burn; A.gust = n === 23 || n === 24;
  }

  D.scene({
    id: 'meribah',
    textArea: 'top',
    verses: {
      '20:1': 'Kadesh, in the desert of Zin, under a sheer pale rock. Miriam dies there, and Moses and Aaron kneel at her cairn.',
      '20:2': 'There is no water; the people gather against Moses and Aaron.',
      '20:3': 'They strive with him: would God we had died when our brothers died before the LORD!',
      '20:4': 'Why have you brought us into this wilderness, that we and our cattle should die here?',
      '20:5': 'Fists in the air: no place of seed, of figs, of vines or pomegranates, and no water to drink.',
      '20:6': 'Moses and Aaron go to the door of the tabernacle and fall on their faces, and the glory of the LORD appears.',
      '20:7': 'The LORD speaks to Moses.',
      '20:8': 'Take the rod; gather the assembly, and speak to the rock before their eyes, and it shall give forth its water.',
      '20:9': 'Moses takes the rod from before the LORD.',
      '20:10': 'The people gathered before the rock. Moses: hear now, you rebels; must we fetch you water out of this rock?',
      '20:11': 'He lifts his hand and strikes the rock twice with his rod, and the water comes out abundantly; the people and their beasts drink.',
      '20:12': 'The light goes cold on the brothers: because you did not believe me, you shall not bring this people into the land.',
      '20:13': 'Evening over the running water: this is the water of Meribah, where Israel strove with the LORD.',
      '20:14': 'A red sandstone gorge on the king’s highway, shut by Edom’s gate. Moses’ messengers come: thus says your brother Israel.',
      '20:15': 'How our fathers went down into Egypt, and the Egyptians vexed us.',
      '20:16': 'We cried to the LORD, and he heard us, and brought us out; we are in Kadesh, at your border.',
      '20:17': 'Let us pass through: we will keep to the king’s highway, and turn neither right nor left.',
      '20:18': 'Soldiers on the walls; the king of Edom points them back: you shall not pass, lest I come out against you with the sword.',
      '20:19': 'We will go by the highway, and if we drink your water we will pay for it.',
      '20:20': 'You shall not pass. Edom comes out through the gate with many people and a strong hand.',
      '20:21': 'Edom refuses Israel passage, and the messengers turn away.',
      '20:22': 'The summit of mount Hor at sunset, high over the plain; below, the whole congregation pitches its tents.',
      '20:23': 'The LORD speaks to Moses and Aaron on mount Hor, by the border of Edom; the wind moves on the bare rock.',
      '20:24': 'Aaron shall be gathered to his people, for he shall not enter the land, because you rebelled at the water of Meribah.',
      '20:25': 'Moses, Aaron and Eleazar his son come up onto the summit.',
      '20:26': 'Strip Aaron of his garments and put them on Eleazar; Aaron shall die there.',
      '20:27': 'They stand on the top in the sight of all the congregation, who watch from far below.',
      '20:28': 'Moses takes Aaron’s robe and puts it on Eleazar; Aaron lies down on the top of the mount and dies, and Moses kneels by him.',
      '20:29': 'A cairn on the empty summit. All the house of Israel mourns for Aaron thirty days.',
      '21:1': 'Day over the plain: the king of Arad’s men come up out of the south and strike the camp, and take some prisoners.',
      '21:2': 'Israel vows a vow to the LORD: deliver this people into our hand.',
      '21:3': 'The LORD hears; far off, the Canaanite towns burn, and the place is called Hormah.',
    },

    setup(k) {
      return { K: paintKadesh(k), kMem: {}, E: paintEdom(k), eMem: {}, H: paintHor(k), hMem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = ref(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { kadesh: KG, edom: 176, hor: 110 }[where], 3);
      f.haze = 0.09; f.wash = 0.6;
      ({ kadesh, edom, hor })[where](f, s, A, t, v, n);
      A.where = where;
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'kadesh' && A.splash) D.particles(t, 0.01, 0.6, (i, age, u) => f.add(SPRING[0] - 6 + (h2(i, 1) - 0.6) * 40 * age, SPRING[1] + 8 - Math.sin(u * Math.PI) * 18, 0.4 * (1 - u), 0.45 * (1 - u), 0.5 * (1 - u)));
      if (A.where === 'hor' && A.gust) D.haze(f, t * 4, 170, 250, 0xe8c0a8, 0.25, 0.6);
      if (A.where === 'hor' && A.smoke > 0.01) D.particles(t, 0.3, 6, (i, age, u) => { const cx = [60, 96, 122][i % 3] - 20; f.puff(cx + age * 4, 120 - age * 8, 3 + age * 2, 0.35 * A.smoke * (1 - u), 0x5a504a); });
    },
  });
})(globalThis.Diorama);
