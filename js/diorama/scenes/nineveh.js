// Jonah 3-4. Sent a second time, Jonah goes to Nineveh and tells it that it has forty days. The whole city, from the
// king down to the cattle, puts on sackcloth, and God spares it. Jonah is furious. He sits on a hill to watch, and is
// glad of a plant that shades him, and angry when it dies; and God asks him which matters more, the plant or the city.
// Its own: scale, and who is small. Two winged bulls of stone as tall as the frame with a man between their feet;
// a king off his throne, on the floor; and then a hilltop looked out from, under leaves as big as shields, with all
// of Nineveh small enough to cover with a hand.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, bayer } = D;
  // One number a verse: 1-10 is chapter 3, 11-21 is chapter 4.
  const num = (ref) => { const [c, v] = ref.split(':').map(Number); return c === 3 ? v : 10 + v; };
  const placeOf = (n) => (n <= 2 ? 'steppe' : n <= 5 ? 'gate' : n <= 9 ? 'hall' : 'hill');
  const SKIES = {
    grey: { cols: [0x6c7c98, 0x98a0ac, 0xc4bcb4, 0xe4d0b0, 0xf0e0bc], amb: [0.88, 0.85, 0.82] },
    day: { cols: [0x4c84b4, 0x7cacc4, 0xb4ccc8, 0xe4dcb8, 0xf4e8c0], amb: [1.02, 0.97, 0.88] },
    hall: { cols: [0x584858, 0x74585c, 0x946c60, 0xb88868, 0xd8a878], amb: [0.6, 0.53, 0.56] },
    gold: { cols: [0x586c98, 0x9894a4, 0xd8b494, 0xf8cc88, 0xfce4a8], amb: [0.94, 0.86, 0.76] },
    dusk: { cols: [0x2c3464, 0x5c5480, 0x9c6c80, 0xdc9474, 0xf8c484], amb: [0.76, 0.66, 0.72] },
    dawn: { cols: [0x40548c, 0x7c84a8, 0xc8a4a8, 0xf8c094, 0xfce0a8], amb: [0.82, 0.77, 0.8] },
    white: { cols: [0xe0c890, 0xe8d49c, 0xf0dca8, 0xf4e4b4, 0xf8ecc4], amb: [1.14, 1.0, 0.8] },
  };
  const skyOf = (n) => (n <= 2 ? 'grey' : n <= 5 ? 'day' : n <= 9 ? 'hall' : n <= 12 ? 'gold' : n <= 15 ? 'dusk' : n === 16 ? 'gold' : n === 17 ? 'dawn' : n <= 20 ? 'white' : 'dusk');
  const SACK = [0xa09078, 0x74685a, 0x504a44], CROWN = [0xf4d070, 0xc89038];

  // ================================================================ the road east (3:1-2)
  // The road east: an oak he was resting under, a wide spring plain, and the city a speck at the far end of the road.
  const roadAt = (x) => 236 - Math.max(0, x - 120) * 0.17 + Math.sin(x / 38) * 4;
  function paintSteppe(k) {
    const far = k.layer(560, 110), L = k.layer(560, 270), MIST = 0xd8d0c0;
    D.paintRange(far, { ridge: D.ridge(5401, 34, 30, 120, 0.4), cols: [0xc4c4cc, 0xacb0c0, 0x949cb0, 0x808aa0], foot: MIST, grain: 24, light: 1, seed: 5401 });
    D.paintRange(L, { ridge: (x) => 148 + Math.sin(x / 90) * 7 + vnoise(x / 26, 0, 5402) * 9, cols: [0xbcc0a4, 0xa0a88c, 0x848e78, 0x6c7868], foot: MIST, grain: 18, light: 1, seed: 5402 });
    D.paintZiggurat(L, 494, 160, { w: 30, h: 19, cols: [0xe0ccb0, 0xc8ac90, 0xa88c7c, 0x8c7470] });
    D.paintCityWall(L, 466, 524, 163, { h: 6, gap: 14, cols: [0xdcc8ac, 0xc4a88c, 0xa48878, 0x88706c] });
    const PALE = [0xd0cc9c, 0xb8b880, 0x9ca468, 0x808c54, 0x647044], EARTH = [0xdcc4a0, 0xc8a884, 0xac8a6c, 0x8c6c58, 0x705448];
    D.paintLand(L, {
      top: 0, line: (x) => 164 + Math.sin(x / 70) * 5 + Math.sin(x / 23) * 1.5, seed: 5403,
      cols: (x, y) => (vnoise(x / 60, y / 14, 5404) + (bayer(x, y) - 0.5) * 0.12 > 0.68 ? EARTH : PALE),
      marks: [['grass', 9, [0xe4e4a8, 0xa8ac6c, 0x606c44]], ['stone', 3, [0xf4ecdc, 0xb8ae9c, 0x78706a]], ['grass', 2, [0xe89878, 0xc05c50, 0x7c4840]]],
      over: (x, y, q) => D.trail(x, y, roadAt(x - 40), 1.5 + q * 7, [0xecdcb8, 0xd0b890], 5405),
    });
    return { far, L, oak: D.paintPlant(k, 'oak', 5406, 1.7), tree: D.paintPlant(k, 'oak', 5407, 0.6), broom: D.paintPlant(k, 'broom', 5408, 0.9) };
  }
  // What people do while they stand about: every few seconds each turns a head, or lifts a hand to say something.
  const idle = (t, i) => {
    const r = h2(Math.floor(t / 2.2 + h2(i, 61) * 5), i + 62);
    return { look: r < 0.2 ? 'down' : r > 0.86 ? 'up' : 'ahead', hand: r > 0.55 && r < 0.8 ? [6, -14 - Math.round(Math.sin(t * 3 + i) * 1.5)] : null, turn: r > 0.3 && r < 0.42 ? -1 : 1 };
  };
  // Blades leaning in waves as the wind goes over them, taller toward the reader. Only where here(x, y).
  function grass(P, t, count, y0, y1, force, here) {
    for (let i = 0; i < count; i++) {
      const x = Math.round(h2(i, 63) * 480), y = Math.round(y0 + h2(i, 64) ** 0.8 * (y1 - y0)), tall = 3 + ((y - y0) / (y1 - y0)) * 5, gust = Math.sin(t * 1.5 * force - x / 44 + y / 60);
      if (here(x, y)) for (let j = 0; j < tall; j++) P.put(Math.round(x + gust * 2 * force * (j / tall) ** 2), y - j, gust > 0.35 ? 0xe8e4ac : j > tall * 0.5 ? 0xb0b070 : 0x7c8050);
    }
  }
  const ease = (u) => { const q = clamp(u, 0, 1); return q * q * (3 - 2 * q); };

  function steppe(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 404, 70, { r: 11, halo: 150 });
    f.layer(A.steppe.far, 1, { x: -40, y: 84 });
    f.layer(A.steppe.L, 1, { x: -40 });
    const P = f.at(1), going = n === 2 && v > 0.8;
    D.flock(P, t, 6, 74, 0x7c7468);
    D.place(f, A.steppe.tree, 300, 178); D.place(f, A.steppe.tree, 262, 186); D.place(f, A.steppe.broom, 372, 214);
    D.place(f, A.steppe.oak, 92, 224);
    grass(P, t, 90, 178, 268, 1, (x, y) => Math.abs(y - roadAt(x)) > 9);
    for (let i = 0; i < 5; i++) D.creature(P, 'sheep', Math.round(196 + i * 17 + Math.sin(t * 0.2 + i * 2) * 6), 196 + (i * 7) % 11, { dir: Math.cos(t * 0.2 + i * 2) > 0 ? 1 : -1, pose: Math.sin(t * 0.5 + i * 2.1) > 0 ? 'graze' : 'walk', frame: t * 2 + i });
    D.drawCast(f, s, A.mem, {
      jonah: { x: going ? 330 : 132, dir: 1, scale: 2, pose: n === 1 ? 'sit' : 'stand', look: n === 1 && v > 1.4 ? 'up' : 'ahead', hold: n === 2 ? 'staff' : null, hand: n === 1 ? [5, v > 2.2 ? -15 : -7] : null },
    }, { jonah: 132 }, { walk: () => ({ pace: 34, max: 6 }), feet: (x) => roadAt(x) + 2, wind: 0.6 });
    f.light(134, 196, 90, n === 1 ? 0.3 + 0.5 * ease((v - 0.6) / 2) + Math.sin(t * 1.3) * 0.05 : 0.2, 1);
  }

  // ================================================================ the gate with the winged bulls (3:3-5)
  const BRICK = [0xf0d4a4, 0xd8b484, 0xb48c68, 0x84644f];
  function paintGate(k) {
    const L = k.layer(520, 270);
    for (let y = 0; y < 232; y++) for (let x = 0; x < 520; x++) { const a = Math.abs(x - 260), arch = a < 66 && (y > 96 || (a / 66) ** 2 + ((y - 96) / 66) ** 2 < 1), ring = a < 84 && (y > 96 || (a / 84) ** 2 + ((y - 96) / 84) ** 2 < 1); if (arch) continue; L.put(x, y, ring && y < 100 ? (Math.floor(Math.atan2(y - 96, x - 260) * 9) % 2 ? 0x3c74a8 : 0xecc468) : y < 14 ? (x % 24 < 13 ? 0xd4b88c : 0x5c8cb0) : y < 24 ? ((x + y) % 14 < 7 ? 0xecc468 : 0x345c90) : y % 9 < 1 || (x + (Math.floor(y / 9) % 2) * 9) % 18 < 1 ? 0xa88c70 : mixc(0xd8bc94, 0xbc9c7c, h2(Math.floor((x + (Math.floor(y / 9) % 2) * 9) / 18), Math.floor(y / 9)))); }
    for (let y = 230; y < 270; y++) for (let x = 0; x < 520; x++) { const p = (y - 226) / 44, u = (x - 260) / (0.5 + p) + 2000, r = Math.floor(Math.sqrt(p) * 5); L.put(x, y, (u + r * 19) % 40 < 1.6 ? 0x9c8468 : mixc(0xe4cca0, 0xc4a884, h2(Math.floor((u + r * 19) / 40), r))); }
    const bull = D.paintBull(k);
    D.stamp(L, D.flip(k, bull), 12, 44); D.stamp(L, bull, 308, 44); return L;
  }
  function paintInside(k) {
    const L = k.layer(180, 200);
    for (let y = 166; y < 200; y++) for (let x = 0; x < 180; x++) L.put(x, y, mixc(0xdcbc8c, 0xc0a07c, vnoise(x / 9, y / 3, 5410)));
    D.paintZiggurat(L, 90, 158, { w: 168, h: 128, cols: BRICK });
    const town = k.layer(180, 60);
    D.paintTown(town, { rise: () => 10, rows: 2, seed: 543, cols: BRICK, haze: 0.2, hazeCol: 0xe8d0a8 });
    D.stamp(L, town, 0, 112);
    return L;
  }
  function gate(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 240, 74, { r: 10, halo: 60 }); f.layer(A.inside, 1, { x: 150, y: 36 });
    const street = f.at(1);
    D.flock(street, t * 0.7, 5, 66, 0x5c5450);
    // people crossing the street inside; they stop when he cries out
    const busy = s.track('busy', n === 3 ? 1 : 0, 1.2);
    if (busy > 0.02) for (let i = 0; i < 7; i++) {
      const dir = i % 2 ? 1 : -1, x = Math.round(150 + ((h2(i, 71) * 180 + t * (9 + h2(i, 72) * 6) * dir) % 180 + 180) % 180);
      D.person(f.at(1, { reveal: busy }), x, 206 + (i % 3) * 4, { who: D.FOLK[(i * 5) % 16], figure: 'crowd', pose: 'walk', dir, frame: t * 4 + i, hold: i % 3 ? null : 'jar' });
    }
    f.layer(A.gate, 1, { x: -20 });
    D.drawCrowd(f, s, A.mem, 'ninevites', 42, (i) => {
      const r = i < 14 ? 0 : i < 32 ? 1 : 2, side0 = i % 2 ? 1 : -1, knot = Math.floor((i % 14) / 4); // knots of three or four, with gaps between
      const x = r === 0 ? 184 + (i % 14) * 8.6 : 240 + side0 * ([52, 104, 160, 206][knot] + (h2(i, 45) - 0.5) * 34), y = [212, 232, 254][r] + (h2(i, 46) - 0.5) * 9;
      if (x < 14 || x > 466 || (r === 0 && (n === 3 || Math.abs(x - 240) < 20)) || (r && Math.abs(x - 240) < 34)) return null;
      const far = Math.hypot(x - 240, (y - 246) * 2), side = x < 240 ? 1 : -1, me = idle(t, i);
      const heard = n === 4 && v > 0.8 + far / 130, on = n === 5 && v > 0.5 + far / 75 + h2(i, 41) * 0.5; // it spreads outward from him
      const look = on ? 'down' : me.look, person = { who: D.FOLK[(i * 7) % 16], cloth: on ? SACK : undefined, x: Math.round(x), y: Math.round(y), scale: r === 2 ? 2 : 1, dir: side, pose: 'stand', look, hand: null };
      if (on) return { ...person, pose: i % 2 ? 'kneel' : 'stand', hand: [4, -13 - Math.round(Math.abs(Math.sin(t * 1.6 + i)) * 4)] };
      if (heard) return { ...person, look: 'ahead', hand: i % 3 === 1 ? [4, -18 + Math.round(Math.sin(t * 2.4 + i))] : i % 3 === 2 ? [7, -13] : null };
      return { ...person, dir: side * me.turn, hand: me.hand };
    }, { dur: 1.6 });
    // he comes in along the street from the left; then he cries out, turning from one side to the other
    const cry = Math.floor(v / 1.7) % 2;
    D.drawCast(f, s, A.mem, {
      gjonah: { person: 'jonah', x: n === 3 && v < 0.4 ? 34 : 240, y: 244, scale: 2, dir: n === 4 && cry ? -1 : 1, look: n === 3 && v > 3.4 ? 'up' : 'ahead', hold: n === 3 ? 'staff' : null, hand: n === 4 ? [8, -20 + Math.round(Math.sin(v * 4) * 2)] : n === 5 && v > 2 ? [4, -13] : null },
    }, { gjonah: 34 }, { walk: () => ({ pace: 56, max: 3.6 }), wind: 0.4 });
    f.light(240, 218, 84, 0.55 + Math.sin(t * 1.1) * 0.05, 1);
  }

  // ================================================================ the king off his throne (3:6-9)
  function paintHall(k) {
    const L = k.layer(520, 270);
    for (let y = 0; y < 270; y++) for (let x = 0; x < 520; x++) { if (y > 196) { const p = (y - 192) / 78, u = (x - 260) / (0.6 + p) + 3000, r = Math.floor(Math.sqrt(p) * 6); L.put(x, y, u % 44 < 1.6 || Math.abs(Math.sqrt(p) * 6 - r) < 0.07 ? 0x4c3c40 : mixc(0x94706a, 0x745458, h2(Math.floor(u / 44), r))); continue; } const st = y > 110; L.put(x, y, y < 12 ? (x % 40 < 14 ? 0x7c4c3c : 0x4c3034) : y < 26 ? ((x + (y > 18 ? 9 : 0)) % 18 < 9 ? 0xd8a848 : 0x345c84) : y < 104 ? mixc(0x8c4844, 0x6c383c, vnoise(x / 24, y / 14, 5420)) : y < 110 ? 0xd8a848 : mixc(0xc4b09c, 0x9c8a80, vnoise(x / 18, y / 12, 5421))); }
    for (let x = 0; x < 520; x++) for (let y = 112; y < 196; y++) { // dressed slabs, each with a band of writing cut across it
      const u = x % 58, line = Math.floor((y - 140) / 5), cutIn = line >= 0 && line < 5 && u > 6 && u < 52 && (y - 140) % 5 < 3 && h2(Math.floor(u / 3) + Math.floor(x / 58) * 40, line + 90) > 0.42 && (u % 3 < 1 || (y - 140) % 5 === 0);
      if (u < 1 || y > 193) L.put(x, y, 0x6c5c5c); else if (u < 2 || y < 114) L.put(x, y, 0xe4d4bc); else if (cutIn) L.put(x, y, 0x84706c);
    }
    const throne = [false, true].map((robe) => D.paintThrone(k, robe)); return { wall: L, throne };
  }
  function hall(f, s, A, t, v, n) {
    f.camera(0); f.layer(A.hall.wall, 1, { x: -20 });
    const P = f.at(1), risen = n > 6 || v > 1.3, sits = n > 6 || v > 4.2;
    f.layer(A.hall.throne[0], 1, { x: 238, y: 84 });
    const robe = s.track('robe', risen ? 1 : 0, 0.5); // he leaves it on the throne
    if (robe > 0.02) f.layer(A.hall.throne[1], 1, { x: 238, y: 84, reveal: robe });
    for (const x of [44, 450]) {
      P.rect(x - 2, 176, 5, 44, 0xa07838); P.ellipse(x, 174, 12, 5, 0xd8a848);
      D.fire(P.as('lamp'), t, x, 172, 7, 13, 1);
      f.light(x, 164, 170, 0.88 + Math.sin(t * 7 + x) * 0.05 + Math.sin(t * 11.3 + x) * 0.04, 1);
    }
    f.light(300, 190, 150, 0.6, 1);
    P.ellipse(214, 249, 40, 6, (x, y) => (vnoise(x / 4, y / 2, 5422) > 0.5 ? 0xb8b0ac : 0x84807f));

    // the king rises, lays off his robe, comes down the steps in sackcloth and sits in the ashes
    const c = {}, plead = Math.round(Math.sin(t * 1.4) * 1.5);
    if (!risen) c.crowned = { person: 'saul', cloth: [0x7c4c9c, 0x54306c, 0x38204c], turban: CROWN, x: 316, scale: 2, dir: -1, look: 'ahead', fade: 0.5 };
    else {
      c.king = { person: 'saul', cloth: SACK, x: 214, scale: 2, dir: n === 7 ? 1 : -1, pose: !sits ? 'stand' : n === 8 ? 'kneel' : 'sit', fade: 0.5,
        look: n === 9 && v > 0.8 ? 'up' : n === 6 ? 'down' : 'ahead', hand: { 7: [9, -14 + plead], 8: [6, -18 + plead], 9: [5, v > 1.4 ? -17 + plead : -7] }[n] || [5, -5] };
    }
    // his nobles go out with the order, and come back in sackcloth
    for (let i = 0; i < 3; i++) {
      const out = n === 7 && i < 2 && v > 1 + i * 0.3, me = idle(t, i + 40), noble = { person: ['jared', 'cainan', 'nahor'][i], x: out ? -50 : [92, 130, 402][i], y: [240, 232, 242][i], scale: 2, dir: i === 2 || out ? -1 : 1, fade: 0.9 };
      if (n >= 8) Object.assign(noble, { cloth: SACK, pose: v > 2.2 || n === 9 ? 'kneel' : 'stand', look: 'down', hand: [4, -12 + Math.round(Math.sin(t * 1.5 + i))] });
      else Object.assign(noble, { look: me.look, hand: n === 7 && !out ? [8, -15 + plead] : me.hand });
      c[`noble${i}`] = noble;
    }
    D.drawCast(f, s, A.mem, c, { crowned: 316, king: 316, noble0: 92, noble1: 130, noble2: 402 },
      { walk: (key) => (key === 'king' ? { pace: 40, max: 2.7 } : { pace: 70, max: 2.2 }), feet: (x) => 250 - 44 * clamp((x - 238) / 46, 0, 1), wind: 0 });

    // the beasts are led in, in sackcloth too
    const near = s.track('beasts', n === 8 ? 1 : 0, 2.6);
    if (near > 0.01) for (const [kind, x0, y, k] of [['sheep', 286, 256, 2], ['ox', 322, 250, 2], ['goat', 356, 258, 2], ['sheep', 384, 252, 2]]) {
      const x = Math.round(x0 + (1 - near) * 240), walking = near < 0.98 || n !== 8, Q = f.at(1);
      D.creature(D.scaled(Q, x, y, k), kind, x, y, { dir: -1, pose: walking ? 'walk' : 'stand', frame: t * 4 });
      const w = kind === 'ox' ? 15 : 10, step = walking ? Math.round(Math.abs(Math.sin(t * 6))) : 0;
      for (let yy = y - k * (kind === 'ox' ? 12 : 9); yy < y - k * 4; yy++) for (let xx = Math.round(x - w * 0.6); xx < x + w * 0.7; xx++) Q.put(xx, yy - step, (xx + yy) % 4 < 1 ? 0x5c5048 : 0x9c8c74);
    }
    if (n === 9) f.light(214, 160, 100, 0.6 * ease((v - 0.6) / 2), 1);
  }

  // ================================================================ the hill east of the city (3:10-4:11)
  // From the hill to the east: grass and thorn at his feet, the river and its fields below, and the whole city beyond them.
  const crest = (x) => 206 - 20 * Math.exp(-(((x - 150) / 120) ** 2)) + clamp((x - 290) / 200, 0, 1) * 50 + Math.sin(x / 19) * 1.5;
  function paintHill(k) {
    const far = k.layer(560, 80), L = k.layer(560, 270), N = k.layer(560, 270), MIST = 0xe0d0b8;
    D.paintRange(far, { ridge: D.ridge(5428, 26, 22, 110, 0.4), cols: [0xccc4cc, 0xb4b0c0, 0x9c9cb0, 0x888ca0], foot: MIST, grain: 24, light: -1, seed: 5428 });
    const GREEN = [0xd4cc9c, 0xb8bc7c, 0x98a864, 0x7c9054], GOLD = [0xe4d0a0, 0xdcc07c, 0xc4a464, 0xa48850], FALLOW = [0xdcc4a4, 0xc4a488, 0xa88870, 0x8c7060];
    const river = (x) => 178 + Math.sin(x / 46) * 5 - x * 0.02;
    D.paintLand(L, {
      top: 0, line: 128, seed: 5429,
      cols: (x, y) => { const p = (y - 122) / 80, plot = h2(Math.floor((x + y * 0.9) / (10 + p * 34)), Math.floor(Math.sqrt(Math.max(0, p)) * 9)); return plot > 0.62 ? GREEN : plot > 0.3 ? GOLD : FALLOW; },
      over: (x, y) => { const d = y - river(x); return d > -1 && d < 6 ? (d < 0.5 ? 0xe4f0ec : d < 3 ? 0x88b4c0 : 0x6498ac) : null; },
      marks: [['grass', 2, [0xe0dca4, 0xa0a468, 0x68744c]]],
    });
    const town = k.layer(250, 52);
    D.paintZiggurat(L, 408, 142, { w: 104, h: 82, cols: BRICK });
    D.paintTown(town, { rise: (x) => 9 + 4 * Math.sin((x / 250) * Math.PI), rows: 2, seed: 547, cols: BRICK, haze: 0.5, hazeCol: 0xe4c8a4, x1: 236 });
    D.stamp(L, town, 288, 104);
    D.paintCityWall(L, 280, 540, 162, { h: 9, gap: 26, cols: BRICK, door: 402 });
    const palm = D.paintPlant(k, 'date', 5431, 0.55);
    for (const [x, y] of [[96, 184], [118, 180], [252, 178], [270, 181], [470, 180], [500, 184]]) D.stamp(L, palm, Math.round(x - palm.w / 2), y - palm.h);
    D.paintLand(N, {
      top: 0, line: (x) => crest(x - 40), seed: 5430, cols: [0xdcd09c, 0xc0b47c, 0xa09860, 0x80804c, 0x64643c],
      marks: [['grass', 10, [0xece4ac, 0xb4b070, 0x6c6c40]], ['stone', 5, [0xf4e8d4, 0xc0b09c, 0x80746c]], ['grass', 1.6, [0xe8b0a0, 0xc07070, 0x7c5048]]],
      over: (x, y, q) => D.trail(x, y, 262 - x * 0.02 + Math.sin(x / 30) * 3 - Math.max(0, 200 - x) * 0.1, 3 + q * 4, [0xe8d4ac, 0xccb088], 5432),
    });
    return { far, L, N, booth: D.paintBooth(k), thorn: D.paintPlant(k, 'thorn', 5434, 0.8), broom: D.paintPlant(k, 'broom', 5435, 0.9) };
  }
  // the plant: a vine up the near pole and over the thatch, its leaves opening one after another (4:6), then withering (4:7)
  const LEAF = Array.from({ length: 30 }, (_, i) => { const x = 74 + h2(i, 71) * 112; return { x, y: 158 - Math.sin(((x - 70) / 120) * Math.PI) * 24 * h2(i, 72) + h2(i, 73) * 9, r: 7 + h2(i, 74) * 6, u: i / 29 }; });
  const VINE = [[76, 224], [73, 206], [79, 190], [74, 174], [84, 160], [104, 152], [128, 156], [152, 150], [178, 156]];
  function gourd(P, grow, dead, t) {
    P = P.as('gourd');
    const stem = dead > 0.5 ? 0x8c7048 : 0x5c8848;
    for (let i = 0; i < VINE.length - 1; i++) if (grow > i / 8) P.line(...VINE[i], ...VINE[i + 1], stem, 2);
    for (const l of LEAF) {
      const g = clamp((grow - l.u * 0.75) * 4, 0, 1), r = l.r * g * (1 - dead * 0.45), cy = l.y + dead * (5 + l.u * 11) + Math.sin(t * 1.1 + l.u * 20) * (1 - dead);
      if (g < 0.05) continue;
      const pal = dead > 0.5 ? [0xb89860, 0x94744c, 0x6c543c] : [0x9ccc6c, 0x68a050, 0x447844], flat = 0.74 - dead * 0.3;
      P.ellipse(l.x, cy, r, r * flat, (x, y) => {
        const a = Math.atan2(y - cy, x - l.x), q = Math.hypot(x - l.x, (y - cy) / flat) / r;
        if (q > 0.84 + Math.cos(a * 5) * 0.16) return null;
        return Math.abs(Math.sin(a * 2.5)) < 0.14 || y < cy - r * 0.2 ? pal[0] : y < cy + r * 0.22 ? pal[1] : pal[2];
      });
    }
    if (grow > 0.9 && dead < 0.5) for (const [x, y] of [[96, 172], [150, 170]]) { P.ellipse(x, y, 4, 6, (px) => (px < x ? 0xf0d068 : 0xc89c40)); P.rect(x, y - 8, 1, 3, 0x5c8848); }
  }
  function living(P, t, n) { // the country goes on below him: smoke from the ovens, light on the river, birds, grass on the hill
    const hot = n >= 18 && n <= 20;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 22; j++) {
      const u = (t * 0.09 + j / 22 + i * 0.3) % 1, x = [286, 322, 414, 448][i] + Math.sin(u * 5 + i + t * 0.3) * 4 * u + u * (hot ? -26 : 9), y = 124 - u * 28;
      for (let d = 0; d < 1 + u * 3; d++) if (bayer(Math.round(x) + d, Math.round(y)) > u) P.put(Math.round(x + d), Math.round(y), 0xd4c8b8);
    }
    for (let i = 0; i < 34; i++) {
      const x = Math.round(h2(i, 35) * 470), wave = Math.sin(t * 1.8 + i * 2.3), y = Math.round(178 + Math.sin((x + 40) / 46) * 5 - (x + 40) * 0.02 + 1 + h2(i, 36) * 3);
      if (wave > 0.3 && y < crest(x) - 2) P.rect(x, y, wave > 0.7 ? 4 : 2, 1, 0xe4f0ec);
    }
    if (!hot) D.flock(P, t * 0.8, 6, 66, 0x5c5058);
  }
  function hill(f, s, A, t, v, n) {
    const dusk = (n >= 13 && n <= 15) || n === 17 || n === 21, blaze = n >= 18 && n <= 20, G = A.hill;
    f.camera(0);
    if (blaze) D.shine(f, 150, 44, { r: 17, halo: 240 }); else if (n === 17) D.overcast(f); else D.shine(f, 432, n === 21 || (n >= 13 && n <= 15) ? 92 : 60, { r: 11, halo: 130 });
    if (dusk) D.drawStars(f, t, A.stars, 0.3);
    f.layer(G.far, 1, { x: -40, y: 74 });
    f.layer(G.L, 1, { x: -40 });
    const P = f.at(1), spare = s.track('spare', n === 10 || n === 21 ? 1 : 0, 2);
    living(P, t, n);
    if (spare > 0.02) f.light(n === 10 ? 260 + 130 * ease(v / 3.6) : 360, 134, 130, (n === 21 ? 0.3 : 0.9) * spare, 1); // it passes over the city from one end to the other
    if (n === 21) {
      for (let i = 0; i < 46; i++) if (Math.sin(t * 0.6 + i * 2) > -0.5) P.glow(Math.round(246 + h2(i, 46) * 222), Math.round(128 + h2(i, 47) * 26), 0xffe08c, 1); // lamps, house after house
      for (let i = 0; i < 14; i++) D.creature(P, i % 3 ? 'sheep' : 'ox', Math.round(286 + (i * 31) % 170 + Math.sin(t * 0.22 + i * 1.7) * 9), 190 + (i * 7) % 14, { dir: Math.cos(t * 0.22 + i * 1.7) > 0 ? 1 : -1, pose: Math.sin(t * 0.5 + i * 2.1) > 0.1 ? 'graze' : 'walk', frame: t * 2 + i });
    }
    f.layer(G.N, 1, { x: -40 });
    D.place(f, G.broom, 44, 222); D.place(f, G.thorn, 236, 214); // nothing here gives shade: that is what the plant is for
    D.place(f, G.broom, 306, 240);
    grass(P, t, 130, 196, 268, blaze ? 2.4 : 1, (x, y) => y > crest(x) + 3);

    const booth = s.track('booth', n >= 15 ? 1 : 0, 1.6), grow = s.track('grow', n >= 16 ? 1.05 : 0, 3.4), dead = s.track('dead', n >= 18 || (n === 17 && v > 2) ? 1 : 0, 2.6);
    if (booth > 0.02) f.layer(G.booth.back, 1, { x: 68, y: 150, reveal: booth });
    if (n === 17 && v < 5) { // the worm at the root
      const x = Math.round(92 - Math.min(v, 2) * 5), W = P.as('worm');
      for (let i = 0; i < 5; i++) W.ellipse(x + i * 4, 225 - Math.round(Math.abs(Math.sin(t * 4 + i)) * 2), 3, 3, (px, py) => (py < 224 ? 0xf08468 : i % 2 ? 0xc83c3c : 0x982838));
      f.light(88, 222, 40, 0.35, 1);
    }
    const sit = n >= 15 && n !== 18, faint = n === 18 && v > 2.4, back = (n === 11 && v > 1.2) || (n === 14 && v > 1.4);
    const wave = (rate, by) => Math.round(Math.abs(Math.sin(v * rate)) * by);
    const hand = { 10: [4, -15], 11: [5, -10], 12: [8, -17 - wave(2.2, 4)], 13: [5, -15 - wave(1.6, 3)], 16: [7, -19], 17: [6, -9], 18: [4, -19], 19: [9, -11 - wave(2.4, 4)], 21: [5, -9] }[n] || null;
    D.drawCast(f, s, A.mem, {
      hjonah: { person: 'jonah', x: n === 10 && v < 0.4 ? 40 : n <= 11 ? 176 : n <= 14 ? 158 : 130, scale: 2, dir: back ? -1 : 1, pose: faint ? 'lie' : n === 13 ? 'kneel' : sit ? 'sit' : 'stand', smile: n === 16, hand,
        look: n === 12 || n === 13 || n === 16 ? 'up' : (n === 14 && v > 1.8) || n === 17 || n === 19 ? 'down' : 'ahead' },
    }, { hjonah: 40 }, { walk: () => ({ pace: 42, max: 3.4 }), feet: (x) => crest(x) + (x < 150 ? 32 : 26), wind: blaze ? 1 : 0.4 });
    if (booth > 0.02) f.layer(G.booth.front, 1, { x: 68, y: 150, reveal: booth });
    if (grow > 0.02) gourd(P, grow, dead, t);
    f.light(150, 196, 80, 0.35, 1);
    A.wind = n === 18 ? 1 : 0;
  }

  D.scene({
    id: 'nineveh',
    textArea: 'top',
    verses: {
      '3:1': 'On dry land again, Jonah hears God speak to him a second time.',
      '3:2': 'Go to Nineveh, that great city, and tell it what I tell you. He gets up and takes the road.',
      '3:3': 'He comes to its gate between two winged bulls of stone. The city is three days’ walk across.',
      '3:4': 'He goes in among the people and cries out: forty days more, and Nineveh will be overthrown!',
      '3:5': 'And they believe God. From the greatest to the least they put on sackcloth.',
      '3:6': 'The king hears, and leaves his throne and his robe on it, and sits down in the ashes.',
      '3:7': 'His nobles carry out the order: nobody is to eat or drink, neither people nor cattle.',
      '3:8': 'Cover them all in sackcloth, man and beast, and cry to God, and give up the violence in your hands.',
      '3:9': 'Who knows? the king says, looking up. God may yet turn, and we may live.',
      '3:10': 'God sees them turn from their evil, and does not do what he had said. Light lies on the city.',
      '4:1': 'On the hill above it Jonah turns his back. He is furious.',
      '4:2': 'I knew it, he tells God, flinging up a hand. I ran because I knew you are kind, and slow to anger.',
      '4:3': 'Take my life, he says on his knees. I would rather die.',
      '4:4': 'Is it right for you to be angry? asks God. He turns away and says nothing.',
      '4:5': 'East of the city he builds a shelter of branches, and sits in it to see what will happen.',
      '4:6': 'God makes a plant grow up over him with great broad leaves, and Jonah is very glad of the shade.',
      '4:7': 'At dawn God sends a worm. It gnaws the stem, and the leaves hang down and wither.',
      '4:8': 'The sun beats on his head and a scorching wind blows from the east, until he faints. Let me die, he says.',
      '4:9': 'Is it right to be angry about the plant? It is, says Jonah. Angry enough to die.',
      '4:10': 'You are sorry for a plant you never worked for, says God, that came in one night and went in the next.',
      '4:11': 'The lamps come out in Nineveh. Should I not be sorry for that great city, and all its people, and its animals?',
    },
    setup(k) { return { mem: {}, steppe: paintSteppe(k), gate: paintGate(k), inside: paintInside(k), hall: paintHall(k), hill: paintHill(k), stars: D.makeStars(140, 520, 100) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { steppe: 150, gate: 150, hall: 120, hill: 108 }[where], n === 18 ? 1.2 : 2.2);
      f.haze = 0.08; f.wash = 0.4; A.wind = 0;
      ({ steppe, gate, hall, hill })[where](f, s, A, t, v, n);
    },
    post(f, s, A) { if (A.wind) for (let i = 0; i < 150; i++) { const u = (s.now * (0.7 + h2(i, 51) * 0.6) + h2(i, 52)) % 1, x = 500 - u * 540, y = 70 + h2(i, 53) * 195 + Math.sin(u * 9 + i) * 5; for (let j = 0; j < 11; j++) f.add(Math.round(x + j), Math.round(y), 0.2, 0.15, 0.06); } },
  });
})(globalThis.Diorama);
