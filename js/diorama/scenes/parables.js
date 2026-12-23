// Matthew 13. A crescent of green hillside round a small cove, and one boat pulled out into the middle of it with Jesus sitting in it.
// From there, the stories: a sower walking one long dark field at first light, from the path to the stones to the thorns to the good
// ground; wheat and tares by moonlight, at harvest and by fire; a seed that becomes a tree bigger than the frame; dough by an oven;
// a light under the ground; one pearl; a net full of fish, seen from under the sea. Then Nazareth at dusk, shutting its doors.
// Its own: the same boat between the stories, the light on the cove moving from morning to night while he talks.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp, mixc } = D;
  const num = (ref) => Number(ref.split(':')[1]);
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, cols.length - 1)];
  const placeOf = (n) => ((n >= 3 && n <= 8) || (n >= 18 && n <= 23) ? 'sower' : (n >= 24 && n <= 30) || (n >= 36 && n <= 43) || n === 49 || n === 50 ? 'tares'
    : n === 31 || n === 32 || n === 44 ? 'tree' : n === 33 ? 'oven' : n === 45 || n === 46 ? 'pearl' : n === 47 ? 'net' : n >= 54 ? 'home' : 'cove');
  const P_ = D.PEOPLE;
  P_.parSower = { ...P_.jabal, cloth: [0xf0dcb4, 0xc4a478, 0x8c6c54] };
  P_.parEnemy = { ...P_.lamech, cloth: [0x4c4870, 0x302c4c, 0x1c1a30] };
  P_.parLord = { ...P_.noah, cloth: [0xc86850, 0x984440, 0x682c34] };
  P_.parAngel = { ...P_.angel, cloth: [0xffffff, 0xfcf0cc, 0xe0c48c] };
  P_.parMerchant = { ...P_.haran, cloth: [0x6cb0a8, 0x3c7c80, 0x24505c] };
  P_.parWoman = { ...P_.jochebed, cloth: [0xe8a878, 0xb87458, 0x804c44] };

  const SKIES = {
    morning: { cols: [0x3c80b8, 0x78b0cc, 0xb8d8d4, 0xf0ecc8, 0xfff4cc], amb: [1.02, 1, 0.92] },
    late: { cols: [0x4c78a8, 0x98acbc, 0xe4cca8, 0xfcd890, 0xffecb0], amb: [1.02, 0.92, 0.78] },
    even: { cols: [0x343c74, 0x74608c, 0xc88488, 0xf8b47c, 0xffdc98], amb: [0.88, 0.74, 0.74] },
    first: { cols: [0x1c2c58, 0x4c4c78, 0x9c6c80, 0xe89c74, 0xffd48c], amb: [0.72, 0.64, 0.72] },
    scorch: { cols: [0xb87c3c, 0xe0a850, 0xf8cc74, 0xffe49c, 0xfff4c4], amb: [1.12, 0.92, 0.66] },
    thorn: { cols: [0x24344c, 0x445c6c, 0x74888c, 0xa8ac9c, 0xd0c8a4], amb: [0.66, 0.74, 0.78] },
    good: { cols: [0x4c80b0, 0x94b4bc, 0xecd49c, 0xffdc7c, 0xfff0ac], amb: [1.06, 0.96, 0.74] },
    grey: { cols: [0x2c3448, 0x4c5468, 0x747888, 0x9c9898, 0xbcb0a0], amb: [0.68, 0.7, 0.8] },
    moon: { cols: [0x06102c, 0x0e1e48, 0x1c3868, 0x385c88, 0x648ca4], amb: [0.46, 0.56, 0.82] },
    harvest: { cols: [0x5c5c8c, 0xb08890, 0xf0b078, 0xffd070, 0xffec9c], amb: [1.04, 0.86, 0.66] },
    fire: { cols: [0x140c1c, 0x341424, 0x6c2430, 0xb84c34, 0xf49048], amb: [0.62, 0.44, 0.46] },
    shine: { cols: [0xe0b860, 0xf8d880, 0xffeca0, 0xfff8c4, 0xffffe4], amb: [1.16, 1.06, 0.86] },
    seed: { cols: [0x7cb0c8, 0xb4d4d4, 0xe4ecd0, 0xfcf4cc, 0xfffce0], amb: [1.04, 1.02, 0.92] },
    dusk: { cols: [0x1c2450, 0x443c70, 0x885c80, 0xd08878, 0xf4bc88], amb: [0.68, 0.6, 0.7] },
    dark: { cols: [0x140c14, 0x20121c, 0x301c24, 0x40242c, 0x502c30], amb: [0.86, 0.68, 0.7] },
    tent: { cols: [0x0c0c20, 0x14142c, 0x1c1c3c, 0x24244c, 0x2c2c58], amb: [0.44, 0.4, 0.54] },
    deep: { cols: [0x7ce0dc, 0x3cb0c0, 0x2088a4, 0x146084, 0x0c3c5c], amb: [0.86, 0.98, 1] },
    town: { cols: [0x141c44, 0x2c3060, 0x544c80, 0x907494, 0xcc9c98], amb: [0.62, 0.62, 0.82] },
  };
  const skyOf = (n) => (n <= 2 ? 'morning' : n <= 5 ? 'first' : n === 6 ? 'scorch' : n === 7 ? 'thorn' : n === 8 ? 'good' : n <= 17 ? (n === 13 || n === 14 || n === 15 ? 'grey' : 'morning') : n === 18 ? 'first' : n === 19 ? 'grey' : n === 20 ? 'first'
    : n === 21 ? 'scorch' : n === 22 ? 'thorn' : n === 23 ? 'good' : n === 24 ? 'late' : n === 25 ? 'moon' : n <= 29 ? 'seed' : n === 30 ? 'harvest' : n <= 32 ? 'seed' : n === 33 ? 'dark' : n <= 35 ? 'late' : n <= 38 ? 'dusk'
    : n === 39 ? 'harvest' : n <= 42 ? 'fire' : n === 43 ? 'shine' : n === 44 ? 'dusk' : n <= 46 ? 'tent' : n === 47 ? 'deep' : n === 48 ? 'late' : n <= 50 ? 'fire' : n <= 53 ? 'even' : 'town');

  // ---------------------------------------------------------------- the cove
  const rim = (x) => { const u = Math.min(1, Math.abs((x - 240) / 246)); return 158 + 62 * Math.sqrt(Math.max(0, 1 - u ** 2.6)); };
  function paintCove(k) {
    const far = k.layer(560, 110), bowl = k.layer(480, 270), horns = k.layer(480, 120);
    D.paintRange(far, { ridge: (x) => D.ridge(901, 66, 34, 92, 0.5)(x) - 30 * Math.exp(-(((x - 200) / 60) ** 2)), cols: [0xd8dcdc, 0xa4bccc, 0x7c9cb8, 0x6080a4], foot: 0xe8e4cc, grain: 22, seed: 901 });
    // two headlands come round from the sides, and the near bank closes the ring
    for (let x = 0; x < 480; x++) { const side = Math.min(x, 479 - x), top = 26 + side * 0.52 + Math.sin(x / 13) * 2 + Math.sin(x / 41) * 3; if (side < 128) for (let y = Math.round(top); y < 92 + (side < 60 ? 28 : 0); y++) { const d = y - top; horns.put(x, y, d < 2 ? 0xe4e898 : pick([0xb8cc70, 0x88a854, 0x5c8448, 0x40643f, 0x2c4c38], 0.2 + d / 20 + (x < 240 ? 0.9 : 0) + (vnoise(x / 13, y / 6, 902) - 0.5) * 1.6, x, y)); } }
    D.paintLand(bowl, { top: 0, line: (x) => rim(x), bottom: 270, seed: 903, cols: [0xe8e894, 0xb4cc64, 0x80a44c, 0x588044, 0x3c603c], marks: [['grass', 20, [0xf0f0a8, 0x94b454, 0x406c3c]]], over: (x, y) => (y < rim(x) + 5 + Math.sin(x / 9) * 1.4 ? (y < rim(x) + 2 ? 0xfff8d8 : 0xe8cc94) : null) });
    return { far, bowl, horns };
  }
  function cove(f, s, A, t, v, n) {
    const C = A.cove, P = f.at(1), grey = n >= 13 && n <= 15, SEA = n >= 51 || n === 48 ? [0xffe8b8, 0xd8a090, 0x8c6c8c, 0x4c4870] : n >= 34 ? [0xfff4c8, 0xb8c4a8, 0x6c9ca0, 0x3c6c84] : [0xf4fff0, 0x74ccc8, 0x3ca0b0, 0x207494];
    f.camera(0);
    if (grey) D.overcast(f); else D.shine(f, n >= 51 || n === 48 ? 118 : n >= 34 ? 160 : 330, n >= 51 ? 132 : n >= 34 || n === 48 ? 108 : 74, { r: 11, halo: 160 });
    D.drift(f, t, A.cloud, 0.07, 1.3, { x: -60, y: 40, reveal: n < 48 ? 0.9 : 0.4 });
    f.layer(C.far, 1, { x: -40, y: 58 });
    D.drawSea(f, t, 142, SEA, 0.1);
    f.layer(C.horns, 1, { y: 86 });
    const out = s.track('boatOut', n === 1 || (n === 2 && v < 1.6) || n === 48 || n >= 52 ? 1 : 0, 3), bob = Math.round(Math.sin(t * 0.9)), B = A.boat, bx = 240 - B.w / 2 - Math.round(out * 40), by = Math.round(196 + out * 20) - B.deck + bob;
    f.layer(B.back, 1, { x: bx, y: by });
    const JX = bx + Math.round(B.w * 0.62), JY = by + B.deck + 2;
    if ((n > 2 && n < 48) || (n === 2 && v > 1.4) || n === 51) {
      const talk = Math.sin(t * 0.6) > 0.2;
      D.person(D.scaled(P, JX, JY, 1.5), JX, JY, { who: 'jesus', dir: n === 10 ? -1 : 1, pose: 'sit', look: n === 16 ? 'ahead' : grey ? 'down' : 'ahead', hand: n === 9 || n === 51 ? [7, -17] : talk ? [6, -14] : null, blink: t % 4.4 < 0.12 });
      if (n >= 9 && n < 48) D.person(D.scaled(P, bx + 24, JY, 1.5), bx + 24, JY, { who: 'peter', dir: 1, pose: 'sit', look: 'ahead', hand: n === 10 && v > 1 ? [7, -15] : null, smile: n === 16 || n === 17 });
      f.light(JX, JY - 18, n === 35 ? 130 : 74, n === 11 || n === 35 ? 1.1 : 0.7, 1);
    }
    f.layer(B.front, 1, { x: bx, y: by });
    if (n === 12) for (let i = 0; i < 60; i++) { const a = h2(i, 911) * 6.28, r = h2(i, 912) * 80 * clamp(v / 3, 0, 1); P.glow(JX + Math.cos(a) * r, 206 + Math.sin(a) * r * 0.16, [1, 0.94, 0.7], 1.1); }
    f.layer(C.bowl, 1);
    D.place(f, A.cypress, 34, 226); D.place(f, A.cypress2, 56, 232); D.place(f, A.olive, 428, 236);
    const cast = {};
    if (n === 1 || (n === 2 && v <= 1.4)) cast.cjesus = { person: 'jesus', scale: 1.5, x: n === 1 && v < 0.3 ? 420 : 262, y: 236, dir: -1, pose: n === 1 && v > 4 ? 'sit' : 'stand' };
    if (n === 48) { [['peter', 150, 1], ['andrew', 196, -1], ['james', 300, 1], ['john', 344, -1]].forEach(([w, x, d], i) => { cast[`f${i}`] = { person: w, scale: 1.5, x, y: 244 + (i % 2) * 6, dir: d, pose: 'sit', look: 'down', hand: Math.sin(t * 1.4 + i * 2) > 0 ? [8, -7] : [5, -12] }; });
      for (const x of [172, 322]) { P.ellipse(x, 246, 13, 8, (a, b) => pick([0xe8b880, 0xb87c58, 0x80504a, 0x54343c], (a - x) / 11 + 1.3 + ((b + (a >> 1)) % 4 === 0 ? 0.7 : 0), a, b)); for (let i = 0; i < 8; i++) fish(P, x - 7 + i * 2, 238 - (i % 3), 0.34, i, 1); }
      for (let i = 0; i < 9; i++) { const u = D.mod(t * 0.35 + i / 9, 1), good = i % 3; if (good) continue; fish(P, 262 - u * 40, 232 - Math.sin(u * 3.1) * 26, 0.4, i + 4, -1); }
      for (let x = 206; x < 292; x++) for (let y = 236; y < 250; y++) if (Math.hypot((x - 249) / 43, (y - 246) / 9) < 1) P.put(x, y, (x + y) % 4 === 0 || (x - y + 400) % 4 === 0 ? 0xf0dcb0 : (vnoise(x / 3, y / 2, 913) > 0.55 ? 0xc8d8e0 : 0x6c8898));
    }
    if (n >= 52) { cast.cjesus = { person: 'jesus', scale: 1.5, x: n === 53 ? (v < 0.3 ? 262 : 452) : 262, y: 238, dir: n === 53 ? 1 : -1, hand: n === 52 && v > 0.8 ? [7, -15] : null }; f.light(cast.cjesus.x, 214, 64, 0.6, 1); }
    if (n === 52) { cast.scribe = { person: 'eli', scale: 1.5, x: 206, y: 246, dir: 1, look: 'down', hand: v > 1.4 ? [8, -12] : null }; P.rect(212, 236, 26, 12, 0x8c5c48); P.rect(212, 236, 26, 2, 0xd8a470); P.rect(224, 238, 3, 5, 0xf4d070); P.rect(210, 228, 28, 7, 0x74483c); if (v > 1.4) { for (let i = 0; i < 9; i++) P.glow(214 + i * 3, 234 - (i % 3), i % 2 ? [1, 0.84, 0.4] : [0.8, 0.9, 1], 1.1); f.light(224, 230, 44, 0.8, 1); } }
    // the multitude, on the bank all round the water, their backs to us
    D.drawCrowd(f, s, A.mem, 'bank', n === 48 || n >= 53 ? 0 : 62, (i) => {
      if (n === 1) return null;
      const x = Math.round(18 + h2(i, 921) * 444), near = Math.abs(x - 240) < 40 && n >= 52, y = Math.round(rim(x) + 12 + h2(i, 922) * 26), shut = grey && i % 3;
      return near ? null : { x, y, dir: x < 240 ? 1 : -1, look: shut ? 'down' : i % 5 === 0 ? 'up' : 'ahead', blink: shut || undefined, pose: i % 3 === 0 ? 'sit' : 'stand', scale: 1, hand: n === 16 && i % 6 === 0 ? [6, -18] : null };
    }, { dur: 2.5 });
    if (n === 17) [[82, 'isaac'], [100, 'moses'], [368, 'david'], [390, 'samuel']].forEach(([x, w], i) => { const k = clamp(v * 0.7 - i * 0.3, 0, 1); if (k > 0) { D.person(f.at(1, { reveal: k * 0.8 }), x, Math.round(115 + Math.min(x, 479 - x) * 0.52), { who: w, figure: 'vision', dir: x < 240 ? 1 : -1, look: 'down', hand: [7, -15] }); f.light(x, 142, 26, k * 0.7, 1); } });
    D.drawCast(f, s, A.mem, cast, { cjesus: 420, f0: 150, f1: 196, f2: 300, f3: 344, scribe: 190 }, { fade: 0.8, walk: () => ({ pace: 34, max: 5 }) });
    A.boatAt = [JX, JY];
  }
  function fish(P, x, y, z, kind, dir) {
    const C = [[0xf4e8c0, 0xd8a85c, 0x9c6840], [0xe0f0f4, 0x88b4c8, 0x4c7c98], [0xf8b090, 0xd06858, 0x8c3c4c], [0xc8e0a0, 0x789c60, 0x486848]][kind % 4], long = (17 + (kind % 3) * 6) * z, tall = (6 + (kind % 4) * 2.4) * z;
    for (let i = -long; i <= long; i++) { const u = i / long, half = tall * Math.pow(Math.max(0, 1 - Math.abs(u) ** 1.8), 0.8); for (let j = -half; j <= half; j++) P.put(x + dir * i, y + j, j > half * 0.35 ? C[0] : (kind % 2 && Math.floor(i / (4 * z)) % 2) || j < -half * 0.5 ? C[2] : C[1]); }
    for (let i = 0; i < 9 * z; i++) for (let j = -i * 0.8; j <= i * 0.8; j++) P.put(x - dir * (long + i - 2 * z), y + j, Math.abs(j) > i * 0.5 ? C[2] : C[1]);
    if (z > 0.3) { P.rect(x + dir * long * 0.66, y - tall * 0.24, Math.max(1, Math.round(2 * z)), Math.max(1, Math.round(2 * z)), 0x1c1c28); P.poly && P.poly([[x - 5 * z, y - tall * 0.9], [x + 5 * z, y - tall * 0.9], [x - 6 * z, y - tall - 6 * z]], C[2]); }
  }

  // ---------------------------------------------------------------- the long field
  const FIELD = (x) => 176 + Math.sin(x / 110) * 9 + Math.sin(x / 43 + 1) * 3 - 12 * Math.exp(-(((x - 1130) / 140) ** 2));
  const SPOT = { way: 0, stone: 330, thorn: 660, good: 960 };
  function paintField(k) {
    const W = 1500, land = k.layer(W, 120), far = k.layer(860, 130), thorns = k.layer(420, 190), arch = k.layer(480, 270);
    D.paintRange(far, { ridge: (x) => 104 - 78 * Math.exp(-(Math.abs((x - 330) / 120) ** 1.35)) - 40 * Math.exp(-(Math.abs((x - 610) / 100) ** 1.5)) - 30 * Math.exp(-(((x - 90) / 90) ** 2)) + (vnoise(x / 11, 2, 930) - 0.5) * 9, cols: [0xe8b0a0, 0xac7c90, 0x6c5880, 0x484468], foot: 0xd8a098, light: 1, grain: 20, seed: 931 });
    D.paintLand(land, { top: 156, line: FIELD, bottom: 270, seed: 932,
      cols: (x, y) => { const w = (vnoise(x / 20, y / 9, 933) - 0.5) * 60, q = x + w; return q < 330 ? [0xe8c090, 0xb88c68, 0x8c6454, 0x644644] : q < 660 ? [0xe8dcc8, 0xb8a89c, 0x887c80, 0x605868] : q < 990 ? [0xa8a878, 0x74805c, 0x505f4c, 0x38443f] : [0xb07c58, 0x805044, 0x5c383c, 0x40282f]; },
      marks: [['clod', 5, [0xf0c898, 0x9c705c, 0x50383c], (x) => x < 320 || x > 990], ['stone', 14, [0xfff4e4, 0xb8a8a0, 0x686070], (x) => x > 330 && x < 660], ['grass', 22, [0xc0c088, 0x647450, 0x344038], (x) => x > 670 && x < 990]],
      over: (x, y, p) => { const path = Math.abs(x - (150 + (y - 176) * 1.5 + Math.sin(y / 9) * 3)); if (path < 14 + p * 34) return path > 12 + p * 32 ? 0x9c7860 : pick([0xf8e0b8, 0xe0bc90, 0xc09c78], 0.5 + (vnoise(x / 7, y / 3, 934)) * 1.6, x, y); if (x > 1020) { const g = D.mod(y - FIELD(x) + Math.sin(x / 40) * 2, 7 + p * 5); return g < 2 ? 0xc89068 : null; } return null; } });
    // thorns: long arching canes, each with hooks, three times a man's height
    for (let i = 0; i < 46; i++) { const x0 = h2(i, 935) * 420, dir = h2(i, 936) > 0.5 ? 1 : -1, tall = 70 + h2(i, 937) * 100, reach = 50 + h2(i, 938) * 90, C = [[0xb88c78, 0x7c5c5c, 0x4c3c48], [0x8c9068, 0x5c6850, 0x38443f]][i % 2]; for (let j = 0; j < 220; j++) { const u = j / 220, x = x0 + dir * reach * u * u * 1.2, y = 189 - Math.sin(u * 2.3) * tall, w = 3.4 * (1 - u) + 0.8; for (let d = 0; d < w; d++) thorns.put(x + d, y, C[Math.min(2, Math.floor(d))]); if (j % 13 === 5) for (let q = 0; q < 5; q++) { thorns.put(x + q * dir, y - 3 + q * 0.5, C[0]); thorns.put(x - q * dir, y + 3 - q * 0.4, C[2]); } } }
    const corn = [[340, 40, 0.8, 58, 941], [190, 62, 1.3, 88, 942], [90, 86, 2, 124, 943]].map(([c, tall, z, h, seed]) => { const L = k.layer(620, h); D.paintBarley(L, c, tall, z, [0xffec94, 0xf0bc50, 0xb87c34, 0x74482c], seed); return L; });
    return { land, far, thorns, corn };
  }
  function sower(f, s, A, t, v, n) {
    const F = A.field, P = f.at(1), where = n <= 4 || n === 18 || n === 19 ? 'way' : n <= 6 || n === 20 || n === 21 ? 'stone' : n === 7 || n === 22 ? 'thorn' : 'good', cam = s.track('sowCam', SPOT[where], 4.5), mid = SPOT[where] + 240;
    f.camera(cam);
    if (n === 7 || n === 19 || n === 22) D.overcast(f); else D.shine(f, n === 6 || n === 21 ? 250 : 366, n === 6 || n === 21 ? 78 : n === 8 || n === 23 ? 98 : 158, { r: n === 6 || n === 21 ? 22 : 11, halo: 190, cols: n === 6 || n === 21 ? [0xffffff, 0xffe890] : undefined });
    f.layer(F.far, 0.25, { x: -40, y: 74 });
    f.layer(F.land, 1, { y: 156 });
    const again = n >= 18, cast = {};
    // what came up, at each place
    if (where === 'stone') {
      const up = s.track('sprout', (n === 5 && v > 1.6) || n === 6 || n === 20 || n === 21 ? 1 : 0, 2.4), burn = s.track('burn', (n === 6 || n === 21) && v > 1.2 ? 1 : 0, 2.6);
      for (let i = 0; i < 70; i++) { const x = 350 + h2(i, 951) * 290, y = FIELD(x) + 12 + h2(i, 952) * 66, z = 0.7 + (y - 180) / 60, h = up * (11 + h2(i, 953) * 8) * z, lean = burn * (h2(i, 954) > 0.5 ? 1 : -1); for (let j = 0; j < h; j++) { const u = j / h, a = lean * u * u * h * 0.8, yy = y - j * (1 - burn * u * 0.55); P.put(x + a, yy, mixc(j > h * 0.6 ? 0xc8ec78 : 0x74b04c, 0xb88044, burn)); if (j === Math.floor(h * 0.6)) for (let q = 1; q < 4 * z; q++) { P.put(x + a + q, yy - q * (0.7 - burn), mixc(0xa0d860, 0x9c6c40, burn)); P.put(x + a - q, yy - q * (0.7 - burn), mixc(0x84c050, 0x9c6c40, burn)); } } }
    }
    if (where === 'thorn') { const g = s.track('thorns', v > 1 || n === 22 ? 1 : 0.25, 3.6); f.layer(F.thorns, 1, { x: 690, y: 40, grow: g, seed: 3 }); for (let i = 0; i < 22; i++) { const x = 760 + h2(i, 955) * 270, y = 214 + h2(i, 956) * 40, h = 9 * (1 - g * 0.5); for (let j = 0; j < h; j++) P.put(x + j * g * 0.6, y - j, 0xc0dc80); } }
    { const g = s.track('corn', (n === 8 && v > 1.8) || n === 23 ? 1 : 0, 4); F.corn.forEach((L, i) => { if (g > 0.01 && i < 2) f.layer(L, 1, { x: 930 - i * 20 + Math.round(Math.sin(t * 1.1 - i) * 1.4), y: [206, 234][i] - L.h, grow: clamp(g * 1.2 - i * 0.1, 0, 1), seed: i }); }); A.cornG = g; }
    if (!again) {
      const go = { 3: [v < 0.3 ? 30 : 118, 226], 4: [218, 214], 5: [v < 0.3 ? 470 : 560, 224], 6: [600, 216], 7: [v < 0.3 ? 740 : 842, 236], 8: [v < 0.3 ? 1010 : 1120, 240] }[n];
      const cast1 = Math.sin(v * 2.6);
      cast.parSower = { scale: 2, x: go[0], y: Math.round(s.track('sowRow', go[1], 2.4)), dir: 1, hand: n === 6 ? null : n === 8 && v > 4 ? null : [8 + Math.round(cast1 * 2), -14 + Math.round(cast1 * 4)], look: n === 6 || n === 8 ? 'down' : 'ahead', hold: undefined };
      f.light(go[0], go[1] - 28, 86, 0.6, 1);
      A.seedAt = n !== 6 && !(n === 8 && v > 4) ? go : null;
    } else {
      A.seedAt = null;
      const who = { 18: ['jesus', 330 - 90, 240], 19: ['bethuel', 236, 236], 20: ['philip', 540, 238], 21: ['philip', 540, 238], 22: ['haran', 890, 236], 23: ['daughter', 1196, 256] }[n];
      cast[`h${n === 21 ? 20 : n}`] = { person: who[0], scale: 2, x: who[1], y: who[2], dir: n === 19 ? -1 : 1, look: n === 19 ? 'up' : n === 20 || n === 23 ? 'up' : n === 21 || n === 22 ? 'down' : 'ahead', smile: n === 20 || n === 23, hand: n === 18 && v > 0.6 ? [8, -16] : n === 20 && v > 0.8 ? [7, -20] : n === 21 ? [3, -19] : n === 22 ? [5, -13] : n === 23 ? [8, -16] : null, pose: n === 21 && v > 3 ? 'sit' : 'stand', turban: n === 22 ? [0xf4d070, 0xc89038] : undefined };
      if (n === 22) for (let i = 0; i < 7; i++) P.rect(900 + (i % 4) * 4, 210 - (i >> 2) * 3, 3, 2, 0xf4d070);
      f.light(who[1], who[2] - 30, 84, 0.65, 1);
    }
    D.drawCast(f, s, A.mem, cast, { parSower: 30, h18: 240, h19: 236, h20: 540, h22: 890, h23: 1196 }, { fade: 0.8, walk: () => ({ pace: 22, max: 5 }) });
    if (n === 4 || n === 19) for (let i = 0; i < 11; i++) { const land = clamp((v - i * 0.22) / 1.6, 0, 1), away = n === 4 ? clamp((v - 6) / 3, 0, 1) : 0, x = lerp(60 + i * 46, 130 + (i % 6) * 26 + (i > 5 ? 14 : 0), land) + away * 160, y = lerp(70 + (i % 4) * 14, 200 + (i % 4) * 15, D.smooth(land)) - away * 120, peck = land === 1 && Math.sin(t * 5 + i * 2) > 0.3 ? 2 : 0; const Q = D.scaled(P, x, y, 2); D.bird(Q, Math.round(x), Math.round(y + peck), { perched: land === 1 && !away, frame: t * 8 + i, dir: i % 2 ? 1 : -1, color: 0x241c2c }); }
    if (A.cornG > 0.01) f.layer(F.corn[2], 1, { x: 910 + Math.round(Math.sin(t) * 2), y: 326 - F.corn[2].h, grow: A.cornG });
    if (where === 'thorn') f.layer(F.thorns, 1.15, { x: 740, y: n === 22 ? 150 : 112, grow: s.track('thorns2', v > 2 || n === 22 ? 1 : 0.1, 3), seed: 5, tint: [0.45, 0.45, 0.55] });
    A.cam = cam;
  }

  // ---------------------------------------------------------------- wheat and tares
  const BARLEY = (x) => 162 + Math.sin(x / 70) * 4;
  function paintTares(k) {
    const far = k.layer(560, 100), land = k.layer(560, 130), barn = k.layer(150, 130);
    D.paintRange(far, { ridge: (x) => 60 - 34 * Math.exp(-(((x - 130) / 90) ** 2)) - 14 * Math.exp(-(((x - 440) / 120) ** 2)) + Math.sin(x / 19) * 2, cols: [0xc8c8c0, 0x98a8b0, 0x74889c, 0x586c88], foot: 0xe0d8bc, grain: 28, seed: 961 });
    D.paintLand(land, { top: 146, line: (x) => BARLEY(x), bottom: 268, seed: 962, cols: [0xe8d088, 0xc0a058, 0x907444, 0x64503a], marks: [['grass', 24, [0xf4e09c, 0xb08c4c, 0x644c38]]] });
    // the barn: a great round granary under a cone of thatch
    for (let y = 0; y < 130; y++) for (let x = 0; x < 150; x++) { const u = (x - 75) / 75; if (y < 58) { const half = 8 + y * 1.18; if (Math.abs(x - 75) < half) barn.put(x, y, pick([0xfce4a0, 0xdcb060, 0xa87c44, 0x74523c, 0x4c3838], 0.8 + (x - 75) / half * 1.2 + (vnoise(x / 2, y / 11, 963) - 0.5) * 1.8 + (y % 15 < 2 ? 0.8 : 0) + (y > 54 ? 1 : 0), x, y)); } else if (Math.abs(x - 75) < 58) { const c = Math.floor(y / 9), w = Math.asin(clamp((x - 75) / 58, -1, 1)) * 60, door = Math.abs(x - 60) < 15 && y > 84 && (y > 96 || Math.hypot((x - 60) / 15, (y - 97) / 13) < 1); barn.put(x, y, door ? pick([0x4c3438, 0x2c2028], (y - 84) / 30, x, y) : pick([0xfcecc8, 0xe0c49c, 0xb0907c, 0x7c6464, 0x544650], 1 + (x - 75) / 58 * 1.5 + (h2(Math.floor((w + (c % 2) * 8) / 16), c) - 0.5) + (y % 9 === 0 || D.mod(w + (c % 2) * 8, 16) < 1 ? 0.7 : 0) + (y < 63 ? 1.2 : 0), x, y)); } }
    const make = (cols) => [[330, 26, 0.7, 40, 964], [220, 40, 1.05, 60, 965], [120, 56, 1.6, 84, 966]].map(([c, tall, z, h, seed]) => { const L = k.layer(600, h); D.paintBarley(L, c, tall, z, cols, seed); return L; });
    const tare = [0, 1].map((q) => { const L = k.layer(600, 90 + q * 14); for (let i = 0; i < 60 - q * 20; i++) { const x0 = h2(i, 967 + q) * 600, tall = (50 + h2(i, 968) * 30) * (1 + q * 0.2); for (let j = 0; j < tall; j++) { const x = x0 + Math.sin(j / 11 + i) * 3; for (let d = 0; d < 1 + q; d++) L.put(x + d, L.h - 1 - j, d ? 0x2c2438 : 0x584468); if (j > tall * 0.45 && j % 5 === 0) for (let a = 0; a < 7; a++) { L.put(x + a, L.h - 1 - j - a * 0.8, 0x8c6494); L.put(x - a, L.h - 1 - j - a * 0.8, 0x5c4470); } } } return L; });
    return { far, land, barn, green: make([0xe4f0a4, 0xa4c464, 0x6c9448, 0x40683c]), gold: make([0xffec94, 0xf0bc50, 0xb87c34, 0x74482c]), tare };
  }
  function tares(f, s, A, t, v, n) {
    const T = A.tares, P = f.at(1), cast = {}, night = n === 25, burning = (n >= 40 && n <= 42) || n === 49 || n === 50, ripe = s.track('ripe', n === 30 || n >= 36 ? 1 : 0, 2.4), grown = s.track('grown', n === 24 ? 0.18 : n === 25 ? 0.4 : 1, 3), weeds = s.track('weeds', n >= 26 && !(n === 30 && v > 2.4) && n < 40 ? 1 : 0, 2.6);
    const cut = s.track('cut', (n === 30 && v > 4) || (n >= 39 && n <= 42) || n >= 49 ? 1 : 0, 2.4), glory = s.track('glory', n === 43 ? 1 : 0, 3);
    f.camera(0);
    if (night) { D.moon(f, 324, 56, 0.86, 13); D.drawStars(f, t, A.stars, 0.8); } else if (burning) D.overcast(f); else if (n >= 36 && n <= 38) D.shine(f, 366, 142, { r: 11, halo: 150 }); else D.shine(f, 330, n === 43 ? 112 : n === 30 || n === 39 ? 112 : 70, { r: 11 + Math.round(glory * 34), halo: 170 + Math.round(glory * 60) });
    f.layer(T.far, 1, { x: -40, y: 88 });
    f.layer(T.land, 1, { x: -40, y: 146 });
    D.place(f, T.barn, 92, 184);
    const sway = (i) => Math.round(Math.sin(t * 1.05 - i * 0.8) * (0.8 + i * 0.6));
    const row = (i, base) => { const tall = grown * (1 - cut * 0.86); if (ripe < 1) f.layer(T.green[i], 1, { x: -60 + sway(i), y: base - T.green[i].h + Math.round((1 - tall) * T.green[i].h * 0.9), reveal: 1 - ripe, clipBottom: base }); if (ripe > 0) f.layer(T.gold[i], 1, { x: -60 + sway(i), y: base - T.gold[i].h + Math.round((1 - tall) * T.gold[i].h * 0.9), reveal: ripe, clipBottom: base }); };
    row(0, 194);
    if (weeds > 0.01) f.layer(T.tare[0], 1, { x: -60 - sway(1), y: 214 - T.tare[0].h, grow: weeds, seed: 4 });
    row(1, 222);
    const two = { scale: 2 }, Y = 238;
    if (n === 24) cast.parLord = { ...two, x: v < 0.3 ? 150 : 268, y: Y, dir: 1, hand: [8 + Math.round(Math.sin(v * 2.6) * 2), -14 + Math.round(Math.sin(v * 2.6) * 4)] };
    if (night) { cast.parEnemy = { ...two, x: v < 0.3 ? 440 : v > 6 ? 470 : 262, y: Y, dir: v > 6 ? 1 : -1, look: 'down', hand: [8, -12 + Math.round(Math.sin(v * 3) * 3)], turban: [0x3c3858, 0x242038] }; f.light(280, 206, 60, 0.45, 1); [[132, 200], [150, 204]].forEach(([x, y]) => D.person(P, x, y, { who: 'son', pose: 'lie', blink: true })); }
    if (n >= 27 && n <= 30) { cast.parLord = { ...two, x: 192, y: Y, dir: 1, hand: n === 28 && v < 2.6 ? [6, -14] : n === 29 ? [8, -19] : n === 30 && v < 2.4 ? [8, -15] : null }; if (n < 30 || v < 2.4) { cast.sA = { ...two, person: 'jabal', x: n === 27 && v < 0.3 ? 420 : 254, y: Y + 4, dir: n === 28 && v > 3 ? 1 : -1, hand: n === 27 ? [7, -15] : n === 28 && v > 3 ? [9, -8] : null, look: n === 28 && v > 3 ? 'down' : 'ahead' }; cast.sB = { ...two, person: 'japheth', x: n === 27 && v < 0.3 ? 460 : 296, y: Y - 2, dir: -1, look: 'down' }; } }
    const bundles = s.track('bundles', (n === 30 && v > 3) || n === 39 || n === 40 || n === 41 ? 1 : 0, 2), pile = burning || n === 39 ? 1 : 0;
    if (n === 30 && v > 2.4 || n === 39) [[236, 1], [300, -1], [352, 1], [404, -1]].forEach(([x, d], i) => { const holy = n === 39; cast[`r${i}`] = { ...two, person: holy ? 'parAngel' : ['jabal', 'japheth', 'nahor', 'son'][i], x, y: Y + (i % 2) * 7, dir: d, pose: holy && v < 1 ? 'stand' : 'work', look: 'down' }; if (holy) f.light(x, 212, 34, 0.5, 1); });
    if (bundles > 0) for (let i = 0; i < 5; i++) { const x = 330 + i * 24, y = 246 - (i % 2) * 5, dark = i % 2 === 0; if (n === 40 || n === 41) continue; const Q = f.at(1, { reveal: bundles }); for (let j = 0; j < 22; j++) { const w = 4 + Math.abs(j - 10) * 0.55; for (let d = -w; d <= w; d++) Q.put(x + d, y - j, j === 10 || j === 11 ? 0xc89060 : pick(dark ? [0x9c74a0, 0x644c74, 0x3c3048] : [0xffec94, 0xe0ac48, 0x9c6c34], 0.8 + d / w + (d * 7 + j) % 3 * 0.3, x + d, y - j)); } }
    if (burning) {
      const big = n === 40 ? 0.7 : n === 41 ? 0.8 : 1, k = clamp(v / 1.2 + (n === 40 ? 0 : 0.6), 0, 1) * big;
      for (let j = 0; j < 16; j++) P.rect(328 - 34 + j * 1.6, 244 - j, 68 - j * 3.2, 1, pick([0x745070, 0x4c3850, 0x2c2034], h2(j, 3) * 2.4, j, j));
      for (let i = 0; i < 9; i++) D.fire(P, t + i * 1.3, 296 + i * 8, 242 - (i % 3) * 4, 12, (30 + (i % 4) * 16 + (4 - Math.abs(i - 4)) * 9) * k, 1);
      f.light(328, 212, 230, 1.15 * k, 1);
      if (n !== 40) [[214, 1], [246, 1], [418, -1], [450, -1]].forEach(([x, d], i) => { const from = n === 41 || n === 49 ? (d > 0 ? x - 110 : x + 60) : x; cast[`a${i}`] = { ...two, person: 'parAngel', x: v < 0.3 ? from : x, y: Y + (i % 2) * 8, dir: d, hand: i % 2 ? [8, -16] : [7, -13], look: n === 42 || n === 50 ? 'down' : 'ahead' }; });
      if (n === 49 || n === 50) D.drawCrowd(f, s, A.mem, 'sever', 24, (i) => { const good = i % 2, x = good ? 40 + h2(i, 971) * 120 : n === 50 ? 372 + h2(i, 971) * 30 : 390 + h2(i, 971) * 76; const start = 190 + h2(i, 972) * 220; return { x: Math.round(v < 1.4 && n === 49 ? start : x), y: Math.round(214 + h2(i, 973) * 14), dir: good ? -1 : 1, look: good ? 'up' : 'down', hand: !good ? [3, -20] : null }; }, { dur: 3 });
      if (n === 42) D.drawCrowd(f, s, A.mem, 'wail', 9, (i) => ({ x: Math.round(372 + h2(i, 974) * 60), y: Math.round(206 + h2(i, 975) * 8), dir: 1, look: 'down', hand: [3, -20], pose: i % 3 ? 'stand' : 'kneel' }), {});
    }
    if (n >= 36 && n <= 38) { cast.tjesus = { ...two, person: 'jesus', x: 156, y: Y, dir: 1, hand: n === 37 ? [8 + Math.round(Math.sin(v * 2.4) * 2), -14] : n === 38 && v > 0.6 ? [9, -17] : null }; [['peter', 216, -1], ['john', 250, -1], ['matthew', 112, 1]].forEach(([w, x, d], i) => { cast[`t${w}`] = { ...two, person: w, x: n === 36 && v < 0.3 ? x + d * -80 : x, y: Y + (i % 2) * 6, dir: n === 38 ? 1 : d, hand: n === 36 && i === 0 && v > 2.6 ? [7, -15] : null }; }); f.light(166, 208, 96, 0.55, 1); }
    if (n === 38) for (let i = 0; i < 26; i++) { const x = 286 + h2(i, 976) * 180, y = 178 + h2(i, 977) * 26; if (i % 3) P.glow(x, y, [1, 0.94, 0.6], 1.1 * clamp(v * 0.6 - i * 0.03, 0, 1)); }
    D.drawCast(f, s, A.mem, cast, { parLord: 150, parEnemy: 440, sA: 420, sB: 460, tjesus: 100, tpeter: 296, tjohn: 330, tmatthew: 32, r0: 236, r1: 300, r2: 352, r3: 404, a0: 104, a1: 136, a2: 478, a3: 510 }, { fade: 0.8, walk: () => ({ pace: 36, max: 5 }) });
    if (glory > 0) D.drawCrowd(f, s, A.mem, 'just', 26, (i) => (n === 43 ? { who: ['parAngel', 'abel', 'daughter', 'enoch', 'marymother'][i % 5], cloth: [0xffffff, 0xfff4d0, 0xf0d494], x: Math.round(150 + h2(i, 978) * 310), y: Math.round(222 + h2(i, 979) * 22), scale: 1.4, dir: i % 2 ? 1 : -1, look: 'up', hand: i % 4 === 0 ? [6, -20] : null } : null), { fade: 2 }), f.light(330, 196, 260, glory * 0.9, 1);
    if (weeds > 0.01) f.layer(T.tare[1], 1, { x: -60 + sway(2), y: 280 - T.tare[1].h, grow: weeds, seed: 6 });
    row(2, 278);
  }

  // ---------------------------------------------------------------- the mustard tree
  const KNOLL = (x) => 218 - 18 * Math.exp(-(((x - 240) / 120) ** 2)) + Math.sin(x / 33) * 1.5;
  function paintTree(k) {
    const far = k.layer(560, 110), land = k.layer(560, 80);
    D.paintRange(far, { ridge: D.ridge(981, 64, 36, 100, 0.4), cols: [0xe8ece0, 0xbcd0cc, 0x98b8bc, 0x7ca0ac], foot: 0xf8f8d8, grain: 24, seed: 981 });
    D.paintLand(land, { top: 194, line: (x) => KNOLL(x - 40), bottom: 272, seed: 982, cols: [0xe8d890, 0xc4b060, 0x94904c, 0x687444, 0x48583c], marks: [['grass', 18, [0xf8f0a8, 0xb0ac58, 0x5c6c40]]] });
    return { far, land, tree: D.paintPlant(k, 'oak', 983, 1.92, [0xfcf4a0, 0xe8d850, 0xb0bc48, 0x748c40, 0x4c6838]) };
  }
  function tree(f, s, A, t, v, n) {
    const T = A.tree, P = f.at(1), dusk = n === 44, g = s.track('mustard', n === 44 || (n === 32 && v > 1) ? 1 : n === 32 ? 0.04 : 0, n === 44 ? 0.1 : 5.5);
    f.camera(0);
    D.shine(f, dusk ? 402 : 384, dusk ? 176 : 84, { r: 11, halo: 170 });
    f.layer(T.far, 1, { x: -40, y: 112 });
    if (g > 0.05) f.layer(T.tree, 1, { x: 240 - T.tree.w / 2, y: KNOLL(240) + 6 - T.tree.h, grow: g, seed: 2, tint: dusk ? [0.62, 0.62, 0.78] : null });
    f.layer(T.land, 1, { x: -40, y: 194, tint: dusk ? [0.7, 0.66, 0.8] : null });
    if (g < 0.5 && n <= 32) { const h = Math.round(4 + g * 80); if (n === 32) for (let j = 0; j < h; j++) { P.put(240, KNOLL(240) + 6 - j, 0x74a044); if (j % 6 === 5) for (let q = 1; q < 5; q++) { P.put(240 + q, KNOLL(240) + 5 - j - q * 0.6, 0xb0d060); P.put(240 - q, KNOLL(240) + 5 - j - q * 0.6, 0x94bc50); } } }
    const cast = {};
    if (n === 31) { cast.man = { person: 'parSower', scale: 2, x: v < 0.3 ? 120 : 214, y: 226, dir: 1, look: 'down', pose: v > 3.4 ? 'kneel' : 'stand', hand: v > 3.4 ? [9, -4] : [7, -15] }; const drop = clamp((v - 3.8) / 0.8, 0, 1), sx = v > 3.4 ? 236 : null; if (sx) { P.glow(sx, lerp(214, 224, drop), [1, 0.9, 0.4], 1.2); P.glow(sx + 1, lerp(214, 224, drop), [1, 0.8, 0.3], 1.2); f.light(sx, 218, 34, 0.8, 1); } }
    if (n === 32 && v > 4) for (let i = 0; i < 16; i++) { const k = clamp((v - 4 - i * 0.16) / 1.5, 0, 1), a = h2(i, 985) * 6.28, r = Math.sqrt(h2(i, 986)), x = lerp(i % 2 ? -20 : 500, 240 + Math.cos(a) * r * 104, D.smooth(k)), y = lerp(40 + (i % 5) * 16, 78 + Math.sin(a) * r * 38, D.smooth(k)); D.bird(D.scaled(P, x, y, 2), Math.round(x), Math.round(y), { perched: k === 1, frame: t * 8 + i, dir: i % 2 ? 1 : -1, color: [0x3c5484, 0xb84c44, 0xfcf4e4, 0x4c3c44][i % 4] }); }
    if (dusk) {
      const dug = clamp((v - 1) / 2, 0, 1), hid = v > 5.4 ? clamp((v - 5.4) / 1.4, 0, 1) : 0, open = dug * (1 - hid * 0.86), HX = 322, HY = 238;
      P.ellipse(HX, HY, 26, 8 * Math.max(0.2, dug), (x, y) => (y < HY - 3 ? 0x3c2830 : 0x5c3c38)); P.ellipse(HX + 38, HY + 1, 15 * dug, 7 * dug, 0x74503f);
      if (dug > 0.2) { P.rect(HX - 12, HY - 7, 24, 9, 0x8c5c40); P.rect(HX - 12, HY - 7, 24, 2, 0xe0a860); for (let i = 0; i < 18; i++) P.glow(HX - 10 + h2(i, 987) * 20, HY - 8 - h2(i, 988) * 4, i % 3 ? [1, 0.84, 0.36] : [1, 1, 0.8], open * 1.3); }
      f.light(HX, HY - 12, 120, open * 1.3, 1); A.treasure = [HX, HY, open];
      cast.finder = { person: 'jabal', scale: 2, x: v > 7 ? 200 : 288, y: 242, dir: v > 7 ? -1 : 1, pose: v > 7 ? 'stand' : 'work', look: v > 7 ? 'ahead' : 'down', smile: v > 3 };
    } else A.treasure = null;
    D.drawCast(f, s, A.mem, cast, { man: 120, finder: 288 }, { fade: 0.8, walk: () => ({ pace: n === 44 ? 50 : 32, max: 4 }) });
  }

  // ---------------------------------------------------------------- the oven, and the pearl
  function paintOven(k) {
    const L = k.layer(480, 270), C = [0xe8a470, 0xb0705c, 0x784854, 0x4c3044, 0x2e2034, 0x1c1426];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      const d = Math.hypot((x - 356) / 150, (y - 170) / 120), dome = Math.hypot((x - 356) / 84, (y - 218) / 112) < 1 && y < 222, mouth = Math.hypot((x - 344) / 34, (y - 204) / 40) < 1 && y < 206;
      if (y > 222) { const p = (y - 222) / 48; L.put(x, y, pick(C, 1.4 + d * 1.6 + (D.mod(x - 240, 40 + p * 20) < 1 ? 1 : 0) + (y - 222 < 2 ? -0.6 : 0), x, y)); continue; }
      if (mouth) { L.put(x, y, pick([0x742c24, 0x3c1820, 0x20101a], (206 - y) / 18, x, y)); continue; }
      if (dome) { const c = Math.floor(y / 10), rimm = Math.hypot((x - 344) / 42, (y - 204) / 48) < 1; L.put(x, y, rimm ? pick([0xffd090, 0xe89860, 0xa85c4c], h2(Math.floor(Math.atan2(y - 204, x - 344) * 5), 1) * 1.8, x, y) : pick([0xf8c48c, 0xc88460, 0x905454, 0x60384c, 0x3c2440], 0.6 + (x - 330) / 60 + (h2(Math.floor((x + (c % 2) * 9) / 18), c) - 0.5) * 1 + (y % 10 === 0 || (x + (c % 2) * 9) % 18 === 0 ? 0.7 : 0), x, y)); continue; }
      L.put(x, y, pick(C, 2 + d * 1.9 + (vnoise(x / 40, y / 30, 991) - 0.5) * 0.6, x, y));
    }
    for (const [x, r] of [[60, 13], [92, 10], [122, 12]]) { L.rect(x - 1, 60, 2, 40, 0x1c1426); for (let i = 0; i < 26; i++) L.ellipse(x + (h2(i, 992) - 0.5) * r, 98 + i * 0.9, 2.4, 2, [0x8c7c48, 0x5c5838, 0x3c3c30][i % 3]); }
    return L;
  }
  function oven(f, s, A, t, v) {
    const P = f.at(1), rise = s.track('leaven', v > 2.2 ? 1 : 0, 5);
    f.camera(0); f.layer(A.oven, 1);
    for (let i = 0; i < 4; i++) D.fire(P, t + i, 326 + i * 12, 204, 9, 20 + (i % 2) * 9, 1);
    f.light(340, 196, 250, 1.15 + 0.06 * Math.sin(t * 6) * Math.sin(t * 2.3), 1); f.light(190, 206, 150, 0.9, 1);
    D.drawCast(f, s, A.mem, { parWoman: { scale: 2, x: 158, y: 244, dir: 1, pose: 'stand', look: 'down', hand: v < 2.4 ? [9, -13 + Math.round(Math.sin(t * 3))] : v > 4 ? [6, -16] : [9, -12] } }, { parWoman: 158 }, {});
    // three measures of meal in a long trough, the dough coming up over its edge
    P.ellipse(224, 214 - rise * 7, 46 + rise * 5, 9 + rise * 17, (x, y) => pick([0xfffaf0, 0xf8e4c0, 0xdcbc98, 0xb08c7c], 0.6 + (x - 224) / -60 + (y - 206 + rise * 16) / 22 + (vnoise(x / 9, y / 5, 993) - 0.5), x, y));
    for (let y = 0; y < 18; y++) for (let x = -54 + y * 0.6; x <= 54 - y * 0.6; x++) P.put(224 + x, 214 + y, y < 2 ? 0xf0b880 : pick([0xc08058, 0x8c5848, 0x5c3a3c, 0x3c2832], 1.3 - x / 60 + y / 14 + (vnoise(x / 12, y / 2, 994) - 0.5) * 1.4, x, y));
    for (const x of [186, 258]) P.rect(x, 232, 5, 16, 0x5c3a3c);
  }
  function paintPearl(k) {
    const L = k.layer(480, 270), C = [0x9c84c0, 0x6c589c, 0x483c74, 0x302850, 0x1e1a38, 0x121024];
    for (let y = 0; y < 270; y++) for (let x = 0; x < 480; x++) {
      if (y > 214) { const d = Math.hypot((x - 262) / 150, (y - 224) / 30); L.put(x, y, pick([0xc85c70, 0x943c58, 0x642844, 0x401c34, 0x261428], 0.8 + d * 1.7 + ((Math.floor(x / 14) + Math.floor((y - 214) / 7)) % 2 ? 0.6 : 0), x, y)); continue; }
      const d = Math.hypot((x - 262) / 210, (y - 180) / 150), fold = Math.sin(x / 15 + Math.sin(y / 60) * 0.9) * 0.9 + Math.sin(x / 6.3) * 0.3; L.put(x, y, pick(C, 1.1 + d * 2.6 + fold + (y < 30 ? (30 - y) / 20 : 0), x, y));
    }
    // the merchant's cloths, tied back on both sides
    for (let y = 0; y < 230; y++) for (const side of [0, 1]) { const w = 92 - Math.sin(clamp(y / 150, 0, 1) * 3.1) * 44 + (y > 150 ? (y - 150) * 0.2 : 0); for (let i = 0; i < w; i++) { const x = side ? 479 - i : i; L.put(x, y, Math.abs(y - 132) < 3 && i > w - 24 ? 0xf0c060 : pick([0x5c9ca0, 0x38707c, 0x244c5c, 0x183440, 0x10222e], 1 + Math.sin(i / 6 + y / 50) * 1.1 + (w - i) / 60, x, y)); } }
    return L;
  }
  function pearl(f, s, A, t, v, n) {
    const P = f.at(1), got = n === 46, X = 262, Y = 190, glow = s.track('pearl', got ? 1 : 0, 2.6), cast = {};
    f.camera(0); f.layer(A.pearl, 1);
    for (let y = 0; y < 26; y++) for (let x = -44 + y * 0.2; x <= 44 - y * 0.2; x++) P.put(X + x, 206 + y, y < 3 ? 0xd8a070 : pick([0x945c4c, 0x643c40, 0x402a34], 1 + x / 44 + (y % 12 === 0 ? 1 : 0), x, y)); 
    P.ellipse(X, 204, 26, 6, (x, y) => pick([0x7c3c68, 0x502848, 0x341c34], (y - 198) / 5 + (x - X) / 40, x, y));
    if (!got) for (let i = 0; i < 9; i++) { const x = X - 34 + i * 8.5; P.ellipse(x, 203 - (i % 2), 2.4, 2.4, (a, b) => (a < x && b < 203 ? 0xf0e8f0 : 0xa898b8)); }
    if (glow > 0.01) { const r = 9, Q = f.at(1, { reveal: glow }); for (let a = -r; a <= r; a++) for (let b = -r; b <= r; b++) { const d = Math.hypot(a, b); if (d > r) continue; const lit = Math.hypot(a + 3, b + 3) / r; Q.glow(X + a, Y + b, lit < 0.3 ? [1, 1, 1] : lit < 0.8 ? [1, 0.94, 0.92] : lit < 1.2 ? [0.9, 0.82, 0.92] : [0.72, 0.66, 0.86], 1.1); } f.warmColor = [1, 0.9, 0.96]; }
    f.light(X, Y, 60 + glow * 170, 0.5 + glow * 0.85, 1);
    cast.parMerchant = { scale: 2, x: n === 45 && v < 0.3 ? 110 : 196, y: 242, dir: 1, turban: [0xf4d070, 0xc89038], look: got ? 'ahead' : 'down', hand: got ? (v > 5 ? [4, -17] : [9, -18]) : v > 2 ? [9, -16] : null, held: !got && v > 2.4 ? (Q, x, y) => { Q.rect(x, y - 3, 3, 3, 0xf0e8f0); } : undefined };
    cast.seller = { person: 'egyptian', scale: 2, x: 332, y: 238, dir: -1, hand: got ? null : [7, -13] };
    if (got && v > 3) for (let i = 0; i < 16; i++) { const u = clamp((v - 3 - i * 0.1) * 1.6, 0, 1); P.glow(lerp(206, 300 + (i % 6) * 5, u), lerp(204, 228 - (i % 4) * 3, u) - Math.sin(u * 3.1) * 18, [1, 0.82, 0.34], 1); }
    D.drawCast(f, s, A.mem, cast, { parMerchant: 110, seller: 332 }, { fade: 0.8, walk: () => ({ pace: 34, max: 3 }), wind: 0 });
  }

  // ---------------------------------------------------------------- the net, from under the sea
  function paintBed(k) {
    const L = k.layer(560, 90), back = k.layer(560, 160);
    D.paintRange(back, { ridge: (x) => 120 - 60 * Math.exp(-(((x - 70) / 70) ** 2)) - 74 * Math.exp(-(((x - 510) / 80) ** 2)) + Math.sin(x / 17) * 5, cols: [0x3c98a8, 0x287890, 0x1c5c78, 0x14445f], grain: 16, seed: 1001 });
    D.paintLand(L, { top: 190, line: (x) => 226 + Math.sin(x / 50) * 6 - 20 * Math.exp(-(((x - 60) / 60) ** 2)), bottom: 276, seed: 1002, cols: [0xb4dcc0, 0x7cb4ac, 0x4c8c94, 0x306c80], marks: [['ripple', 8, [0xd8f0d0, 0x6ca8a4, 0x306c80]], ['stone', 1.2, [0xc8e8d8, 0x6c9c9c, 0x2c5c6c]]] });
    return { bed: L, back };
  }
  function net(f, s, A, t, v) {
    const P = f.at(1), pull = D.smooth(clamp((v - 1.4) / 7, 0, 1));
    f.camera(0);
    f.layer(A.bed.back, 1, { x: -40, y: 80 });
    f.layer(A.bed.bed, 1, { x: -40, y: 190 });
    for (let i = 0; i < 16; i++) { const x0 = [24, 58, 408, 446][i % 4] + h2(i, 1003) * 26, tall = 50 + h2(i, 1004) * 70; for (let j = 0; j < tall; j++) { const x = x0 + Math.sin(j / 15 + t * 1.1 + i) * (2 + j / 16); P.rect(x, 244 - j, 3, 1, j % 6 < 3 ? 0x3c9c74 : 0x246c60); } }
    // the hull overhead, and the net hanging from it
    const top = 56, bx = 240 + Math.round(Math.sin(t * 0.5) * 3);
    for (let x = -62; x <= 62; x++) { const h = 17 * Math.sqrt(Math.max(0, 1 - (x / 62) ** 2)); for (let y = 0; y < h; y++) P.put(bx + x, top + y, pick([0x8c6c58, 0x5c4c50, 0x3c3c4c, 0x283040], y / 5 + (y % 5 === 0 ? 0.8 : 0) + 0.4, x, y)); }
    for (let x = 0; x < 480; x++) { const w = top - 2 + Math.sin(x / 13 + t * 1.6) * 2; if (Math.abs(x - bx) > 60) { P.put(x, w, 0xf4ffff); P.put(x, w + 1, 0xa4ecec); } }
    const wide = lerp(168, 96, pull), low = lerp(206, 178, pull), wall = (u) => [bx + Math.sin(u) * wide * (0.62 + 0.38 * Math.sin(Math.abs(u) / 1.57 * 1.57)), 104 + Math.cos(u) * (low - 104)];
    const inside = (x, y) => { const dy = (y - 104) / (low - 104), hw = dy < 0 ? lerp(40, wide * 0.86, clamp((y - 70) / 34, 0, 1)) : wide * 0.86 * Math.sqrt(Math.max(0, 1 - dy * dy)) + 8; return y > 72 && y < low && Math.abs(x - bx) < hw; };
    for (let i = 0; i < 34; i++) { const z = 0.55 + h2(i, 1005) * 0.75, sp = 9 + h2(i, 1006) * 16, d = i % 2 ? 1 : -1, hx = bx + (h2(i, 1007) - 0.5) * wide * 1.25, hy = lerp(100, low - 16, h2(i, 1008)); const free = i > 24; const fx = free ? D.mod(h2(i, 1009) * 560 + d * t * sp, 560) - 40 : hx + Math.sin(t * 0.8 + i) * 12, fy = free ? 100 + h2(i, 1010) * 110 : hy + Math.sin(t * 1.1 + i * 2) * 4; if (free && inside(fx, fy)) continue; fish(P, Math.round(fx), Math.round(fy), z, i, free ? d : Math.cos(t * 0.8 + i) > 0 ? 1 : -1); }
    for (let y = 72; y < low + 2; y++) for (let x = 60; x < 420; x++) { if (!inside(x, y)) continue; const edge = !inside(x - 2, y) || !inside(x + 2, y) || !inside(x, y + 2); if (edge) P.put(x, y, 0xfcf0c8); else if ((x + y) % 12 === 0 || D.mod(x - y, 12) === 0) P.put(x, y, 0xd8c8a0); }
    for (let i = -4; i <= 4; i++) P.ellipse(bx + i * wide * 0.18, low + 1 - Math.abs(i) * 3, 2, 2, 0x4c5c6c);
    f.warmColor = [0.8, 1, 0.94]; f.light(bx, 140, 150, 0.45, 1);
  }

  // ---------------------------------------------------------------- his own country
  function paintHome(k) {
    const far = k.layer(560, 110), hillL = k.layer(560, 270), syn = k.layer(190, 150);
    const up = (x) => 214 - 96 * D.smooth(clamp((x - 180) / 330, 0, 1));
    D.paintRange(far, { ridge: D.ridge(1011, 60, 36, 110, 0.4), cols: [0xa89cc0, 0x7c78a4, 0x5c5c88, 0x444870], foot: 0xc8a0a8, grain: 24, seed: 1011 });
    D.paintLand(hillL, { top: 0, line: (x) => up(x), bottom: 272, seed: 1012, cols: [0xa8ac9c, 0x747f80, 0x505f6c, 0x38465c, 0x283350], marks: [['grass', 12, [0xc0c0a4, 0x68747c, 0x303c54]]], over: (x, y, p) => D.trail(x, y, up(x) + 26 + p * 12, 5 + p * 5, [0xe4d0bc, 0xa8949c], 1013) });
    D.paintVillage(hillL, { x0: 330, x1: 540, base: (x) => up(x) + 12, cols: [0xe0d0cc, 0xa89cac, 0x74708c, 0x4c4c6c], rows: 5, seed: 1014 });
    for (let y = 0; y < 150; y++) for (let x = 0; x < 190; x++) { const c = Math.floor(y / 12), xx = x + h2(c, 1015) * 40, wide = 26 + (c % 3) * 6, door = Math.abs(x - 118) < 25 && y > 72 && (y > 96 || Math.hypot((x - 118) / 25, (y - 97) / 25) < 1), frame = !door && Math.abs(x - 118) < 33 && y > 62 && (y > 96 || Math.hypot((x - 118) / 33, (y - 97) / 34) < 1); if (door) { syn.put(x, y, pick([0xffd48c, 0xf0a860, 0xc07850], (y - 72) / 34 + Math.abs(x - 118) / 24, x, y)); continue; } syn.put(x, y, pick([0xf0dcd4, 0xb4a4b4, 0x807898, 0x585478, 0x3a3a5c], frame ? 0.5 + h2(Math.floor(Math.atan2(y - 97, x - 118) * 4), 2) : 1.4 + (150 - x) / 150 * 1.5 + (h2(Math.floor(xx / wide), c) - 0.5) * 0.9 + (y % 12 === 0 || xx % wide < 1 ? 0.8 : 0) + (y < 6 ? -1.4 : y < 9 ? 1.4 : 0), x, y)); }
    return { far, hill: hillL, syn };
  }
  function home(f, s, A, t, v, n) {
    const H = A.home, P = f.at(1), cast = {}, two = { scale: 2 }, shut = s.track('shut', n >= 57 ? 1 : 0, 2.4);
    f.camera(0);
    D.drawStars(f, t, A.stars, 0.4 + shut * 0.4);
    f.layer(H.far, 1, { x: -40, y: 88 }); f.layer(H.hill, 1, { x: -40 });
    f.layer(H.syn, 1, { x: -34, y: 80 });
    if (shut > 0) for (let y = 152; y < 230; y++) for (let x = 0; x < 50 * shut; x++) { const ax = 59 + x - 34 + 34, dx = 59 + x; if (y > 176 || Math.hypot((dx - 84) / 25, (y - 177) / 25) < 1) P.put(dx, y, pick([0x8c6460, 0x5c444c, 0x3c3044], 0.8 + (x % 12 === 0 ? 1 : 0) + (vnoise(x / 2, y / 9, 1016) - 0.5), x, y)); }
    f.warmColor = [1, 0.72, 0.42]; f.light(84, 200, 130, (1 - shut) * 1.1, 1);
    for (let i = 0; i < 26; i++) { const x = 304 + h2(i, 1017) * 178, y = 214 - 96 * D.smooth(clamp((x - 140) / 330, 0, 1)) + 6 - h2(i, 1018) * 26, lamp = clamp((1 - s.track('lampsOut', n === 58 ? 1 : n === 57 ? 0.4 : 0, 4)) * 1.6 - h2(i, 1019) * 0.6, 0, 1); if (lamp > 0) { P.glow(x, y, [1, 0.78, 0.36], lamp * 1.1); P.glow(x + 1, y, [1, 0.66, 0.3], lamp); } }
    const J = n === 54 ? (v < 0.3 ? 330 : 138) : n <= 56 ? 138 : n === 57 ? 190 : (v < 0.3 ? 190 : 420);
    if (n < 58) cast.hjesus = { ...two, person: 'jesus', x: J, y: 244, dir: n === 57 ? -1 : 1, hand: n === 54 && v > 5 ? [8, -16] : n === 57 && v > 1 ? [7, -14] : null };
    if (n <= 57) [['cainan', 206, 1], ['nahor', 244, 2], ['jochebed', 278, 0], ['laban', 318, 3], ['bilhah', 350, 4]].forEach(([w, x, i]) => { const off = n === 57 && v > 2.4; cast[`n${i}`] = { ...two, person: w, x: off ? x + 70 + i * 6 : x, y: 240 + (i % 3) * 7, dir: off ? 1 : n === 55 && i % 2 ? 1 : -1, look: n === 57 ? 'down' : 'ahead', hand: n === 54 && v > 3 ? (i % 2 ? [5, -18] : null) : n === 55 && i === 1 && v > 0.8 ? [8, -17] : n === 56 && i % 2 === 0 ? [6, -15] : null }; });
    if (n === 55 || n === 56) { const k = 1; cast.hmary = { ...two, person: 'mary', x: 52, y: 246, dir: 1, look: 'down' }; if (n === 56) { cast.sis1 = { ...two, person: 'daughter', x: 26, y: 240, dir: 1 }; } f.light(56, 218, 60, 0.4, 1); }
    f.light(Math.min(J, 200), 214, 70, n === 58 ? 0 : 0.6, 1);
    D.drawCast(f, s, A.mem, cast, { hjesus: 330, n0: 278, n1: 206, n2: 244, n3: 318, n4: 350, hmary: 52, sis1: 26 }, { fade: 0.8, walk: () => ({ pace: 40, max: 5 }) });
    if (n === 58) { const x = lerp(190, 372, clamp(v / 9, 0, 1)), y = 214 - 96 * D.smooth(clamp((x - 140) / 330, 0, 1)) + 32 - (x - 190) * 0.02; D.person(D.scaled(P, x, y, 1), Math.round(x), Math.round(y), { who: 'jesus', dir: 1, pose: 'walk', frame: t * 3, look: 'down' }); f.light(x, y - 14, 58, 0.9, 1); }
  }

  D.scene({
    id: 'parables',
    textArea: 'top',
    verses: {
      '13:1': 'A green cove in the morning. Jesus comes down the bank and sits by the water.',
      '13:2': 'The whole bank fills with people. He gets into a boat, and it stands out a little way from them.',
      '13:3': 'First light on a long dark field. A sower comes over it, casting seed.',
      '13:4': 'Some falls on the path, and birds come down on it and eat it up.',
      '13:5': 'Some falls among stones, and green shoots stand up at once.',
      '13:6': 'The sun comes over them, white and huge, and they bend, and brown, and lie down.',
      '13:7': 'Some falls among thorns; the thorns arch up over the shoots and shut out the sky.',
      '13:8': 'And some in good ground. The corn comes up gold and thick all round him.',
      '13:9': 'From the boat Jesus lifts his hand to all the bank.',
      '13:10': 'Peter leans across the boat to ask him why.',
      '13:11': 'The light in the boat grows round the two of them.',
      '13:12': 'It spreads out over the water in points of gold.',
      '13:13': 'A cloud comes over. On the bank, face after face looks down.',
      '13:14': 'They stand and hear, and nobody moves.',
      '13:15': 'Their eyes are shut. Jesus looks down at the water.',
      '13:16': 'The sun comes back, and here and there on the bank a hand goes up.',
      '13:17': 'On the headlands the old prophets stand faintly, looking down at what they longed to see.',
      '13:18': 'In the dark field again, Jesus himself stands on the path.',
      '13:19': 'A man on the path looks up as the black birds come down round his feet.',
      '13:20': 'A young man among the stones stands glad in the new green.',
      '13:21': 'The hot sun; the green goes brown, and he sits down among it with his head in his hand.',
      '13:22': 'A rich man counts his gold while the thorns close over him.',
      '13:23': 'A girl stands in the good ground with corn to her waist, looking up.',
      '13:24': 'Late sun on another field, by a great round barn. Its master sows good seed.',
      '13:25': 'Moonlight; the servants lie asleep. A dark figure goes through the field sowing, and slips away.',
      '13:26': 'The wheat comes up green, and up through it come purple weeds.',
      '13:27': 'Two servants hurry to the master and ask where they came from.',
      '13:28': 'An enemy, he says. One of them bends to pull them up.',
      '13:29': 'The master lifts his hand to stop him.',
      '13:30': 'Harvest. Reapers bind the weeds in dark bundles, and the wheat in gold.',
      '13:31': 'A man kneels on a bare rise and puts one shining speck into the ground.',
      '13:32': 'It comes up a thread, then a shoot, then a tree that fills the sky, and birds come from everywhere to live in it.',
      '13:33': 'By a red oven a woman works leaven into a trough of meal; it swells up slowly over the edge.',
      '13:34': 'Afternoon on the cove. He is still talking to them from the boat.',
      '13:35': 'The light spreads from him over the water, as if it had been kept there from the beginning.',
      '13:36': 'Evening by the ripe field. The people have gone, and the disciples come and ask him about the tares.',
      '13:37': 'His hand moves as the sower’s did.',
      '13:38': 'He points over the field, and some of the ears begin to shine.',
      '13:39': 'The reapers in the gold are angels.',
      '13:40': 'Night. The dark bundles burn.',
      '13:41': 'Angels come in from both sides of the field.',
      '13:42': 'The fire stands up like a furnace, and people weep in its light.',
      '13:43': 'Then the sun, and the righteous standing in it, as bright as it is.',
      '13:44': 'Dusk under the great tree. A man digs, and light comes up out of the ground; he covers it, and runs off glad.',
      '13:45': 'Inside a dark tent hung with cloths, a merchant turns over small pearls one by one.',
      '13:46': 'And then one pearl, bright as a moon. He pours out all his gold for it.',
      '13:47': 'Under the sea: a net comes down from a boat’s dark keel and closes round fish of every kind.',
      '13:48': 'On the shore they sit and sort them, the good into baskets, the bad thrown back.',
      '13:49': 'By the furnace again angels part the people, to the left and to the right.',
      '13:50': 'The fire burns high on one side; on the other they look up.',
      '13:51': 'Sunset on the cove. He asks if they have understood.',
      '13:52': 'A householder opens his chest, and brings out things new and old.',
      '13:53': 'Jesus goes away along the bank, and the cove is empty.',
      '13:54': 'Blue dusk in his own country. He stands at the lit door of the synagogue, and the people stare.',
      '13:55': 'Is not this the carpenter’s son? One points to him; Mary stands near the wall.',
      '13:56': 'His sisters stand there too. The neighbours murmur together.',
      '13:57': 'They turn their backs and go, and the door shuts.',
      '13:58': 'He goes up the road past the houses alone, and their lamps go out.',
    },
    setup(k) {
      const cloud = k.layer(900, 60); D.paintCloud(cloud, 'cumulus', 1021, [0xffffff, 0xfcf4ec, 0xe0e0e8, 0xbcc8d8], 0.42);
      return { mem: {}, cove: paintCove(k), field: paintField(k), tares: paintTares(k), tree: paintTree(k), oven: paintOven(k), pearl: paintPearl(k), bed: paintBed(k), home: paintHome(k), cloud, boat: D.paintBoat(k, 96, false),
        cypress: D.paintPlant(k, 'cypress', 1022, 1.6), cypress2: D.paintPlant(k, 'cypress', 1023, 1.2), olive: D.paintPlant(k, 'oak', 1024, 0.9, [0xe0e4b0, 0xacb884, 0x7c9064, 0x586c50, 0x3c4c40]), stars: D.makeStars(150, 520, 150) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { cove: 142, sower: 178, tares: 160, tree: 180, oven: 200, pearl: 200, net: 230, home: 176 }[where], n === 32 ? 3 : 2);
      f.haze = 0.09; f.wash = 0.5;
      ({ cove, sower, tares, tree, oven, pearl, net, home })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, n = A.n;
      if (A.where === 'sower' && A.seedAt) { const [x, y] = A.seedAt, sx = f.sx(x, 1); D.particles(t, 0.03, 0.9, (i, age, u) => { const a = 26 + h2(i, 1031) * 46, px = sx + 16 + a * age * 1.5, py = y - 32 - age * 26 + age * age * 74 + (h2(i, 1032) - 0.5) * 6; if (py < y + 8) { f.blend(px, py, 0xffe8a0, 1); f.blend(px + 1, py, 0xf0c060, 0.9); } }); }
      if (A.where === 'sower' && (n === 6 || n === 21)) D.haze(f, t, 150, 230, 0xffecb0, 0.5, 0.4);
      if (A.where === 'tares' && ((n >= 40 && n <= 42) || n === 49 || n === 50)) { D.particles(t, 0.03, 3, (i, age, u) => f.add(328 + (h2(i, 1033) - 0.5) * 70 + Math.sin(age * 2 + i) * 12, 210 - age * 46, 1 - u, 0.5 * (1 - u), 0.12 * (1 - u))); D.rise(f, t, 328, 170, 14, 1, 70, 0x5c3438); }
      if (A.where === 'tares' && n === 43) D.shaft(f, t, 330, 244, 0.8, { spread: 180, lean: 0, color: 0xfffce0 });
      if (A.where === 'tree' && A.treasure && A.treasure[2] > 0.05) { const [x, y, k] = A.treasure; for (let q = y - 90; q < y - 4; q++) { const half = 10 + (y - q) * 0.34; for (let a = Math.round(x - half); a <= x + half; a++) if ((1 - Math.abs(a - x) / half) * (1 - (y - q) / 92) * k > bayer(a, q)) f.add(a, q, 0.4, 0.3, 0.1); } }
      if (A.where === 'net') { for (const [x, sp] of [[110, 16], [230, 26], [360, 18]]) D.shaft(f, t, x + Math.sin(t * 0.3) * 8, 236, 0.6, { spread: sp, lean: 50, color: 0xd8fff0 }); for (let i = 0; i < 22; i++) { const u = D.mod(h2(i, 1034) + t * 0.07, 1); f.blend(60 + h2(i, 1035) * 360 + Math.sin(t * 2 + i) * 3, 236 - u * 170, 0xe8ffff, 0.6); } }
      if (A.where === 'pearl' && n === 46) for (let i = 0; i < 18; i++) { const a = i * 0.35 + t * 0.15, r = 14 + (i % 5) * 9 + Math.sin(t + i) * 3; f.add(262 + Math.cos(a * 3) * r, 190 + Math.sin(a * 3) * r * 0.8, 0.4, 0.36, 0.42); }
    },
  });
})(globalThis.Diorama);
