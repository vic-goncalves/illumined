// Genesis 4. The land east of Eden, seen as one long journey east: Adam and Eve's shelter (with the
// garden's flaming sword a far glint on the western horizon), Cain's grain field and the two altars,
// Abel's pasture, then dry thorny ground running out to Nod, where Cain's city grows by firelight.
// The light goes from the rose dawn of Cain's birth through a storm and an ash dusk to the night of
// Nod, and comes back as a clear dawn when Seth is born and men begin to call upon the LORD.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp, smooth, TAU } = D;
  const WORLD_W = 1060;
  const HORIZON = 186;
  const FEET = 236;
  const FIELD = [160, 300]; // Cain's grain
  const ALTAR = { cain: 330, abel: 392, home: 176 };
  const ABEL_FALLS = 304; // at the field's edge: half in the grain, half in the open
  const HEARTH = 738; // the fire at the heart of the city

  const SKIES = {
    birth: { cols: [0x6a6a9a, 0xb08aa0, 0xe8b0a0, 0xf8d0a8, 0xfff0d8], amb: [1, 0.86, 0.78] },
    toil: { cols: [0x7898c0, 0xa8bcd0, 0xd8d4c4, 0xeadcc0, 0xf2e2c4], amb: [1, 0.96, 0.9] },
    offering: { cols: [0x5a78a8, 0x9a98a8, 0xe0b88a, 0xf2c882, 0xfadca0], amb: [1, 0.88, 0.7] },
    wrath: { cols: [0x4a4a62, 0x6a6476, 0x8e8282, 0xa89a8e, 0xb8a894], amb: [0.74, 0.72, 0.76] },
    storm: { cols: [0x3a3c50, 0x5a5662, 0x8a7a6a, 0xb09878, 0xc4a880], amb: [0.72, 0.66, 0.62] },
    reckoning: { cols: [0x22283e, 0x3e3a52, 0x6a5462, 0x9a6a5e, 0xb87a5a], amb: [0.56, 0.5, 0.56] },
    exile: { cols: [0x0c1022, 0x1a1e38, 0x2e2e4a, 0x4a3e52, 0x5e4a50], amb: [0.46, 0.46, 0.58] },
    nod: { cols: [0x080a18, 0x12142a, 0x22203a, 0x3e2e3a, 0x5a3a34], amb: [0.44, 0.42, 0.54] },
    seth: { cols: [0x5a7aa8, 0x98b0c0, 0xd8d8b0, 0xf4e4a8, 0xfff4d0], amb: [0.98, 0.94, 0.84] },
    call: { cols: [0x6a90c8, 0xa8c4d8, 0xe8e0c0, 0xfce8b0, 0xfff8e0], amb: [1.04, 0.98, 0.88] },
  };
  function skyName(s) {
    const c = s.cur;
    if (c === '4:1') return 'birth';
    if (c === '4:2') return 'toil';
    if (!s.reached('4:5')) return 'offering';
    if (!s.reached('4:8')) return 'wrath';
    if (c === '4:8') return 'storm';
    if (!s.reached('4:16')) return 'reckoning';
    if (c === '4:16') return 'exile';
    if (!s.reached('4:25')) return 'nod';
    return c === '4:25' ? 'seth' : 'call';
  }
  // world x of the sun or moon at depth 0.04, so it barely moves with the camera
  const SUN = { birth: [60, 150], toil: [240, 40], offering: [380, 110], wrath: [380, 130], storm: [380, 150], reckoning: [420, 200], seth: [380, 160], call: [380, 120] };

  function cameraFor(c) {
    const v = Number(c.split(':')[1]);
    if (v === 1 || v >= 25) return 0;
    if (v <= 2) return 160;
    if (v <= 5) return 180;
    if (v <= 7) return 160;
    if (v === 8) return 80;
    if (v <= 15) return 120;
    if (v === 16) return 380;
    if (v <= 18) return 520;
    return v === 19 ? 540 : 560;
  }

  // Who is where at each verse. Everyone not listed is out of the picture (they dissolve away).
  function castFor(s) {
    const c = s.cur, v = s.vt, home = { wear: 'skins' };
    const at = {};
    switch (c) {
      case '4:1':
        at.adam = { ...home, x: 94, dir: 1, look: 'down', smile: true };
        at.eve = { ...home, x: 112, dir: -1, hold: 'baby', hand: [3, -15], smile: true, look: 'down' };
        break;
      case '4:2': at.cain = { x: 236, pose: 'work', dir: 1 }; at.abel = { x: 452, dir: -1, hold: 'staff', hand: [3, -13] }; break;
      case '4:3': at.cain = { x: 318, pose: 'kneel', dir: 1, look: 'down' }; at.abel = { x: 452, dir: -1, hold: 'staff', hand: [3, -13] }; break;
      case '4:4': at.cain = { x: 318, pose: 'kneel', dir: 1, look: 'up' }; at.abel = { x: 404, pose: 'kneel', dir: -1, look: 'up' }; break;
      case '4:5': at.cain = { x: 312, dir: -1, look: 'down' }; at.abel = { x: 404, pose: 'kneel', dir: -1, look: 'up', smile: true }; break;
      case '4:6': at.cain = { x: 300, dir: 1, look: 'down' }; at.abel = { x: 452, dir: -1, hold: 'staff', hand: [3, -13] }; break;
      case '4:7': at.cain = { x: 300, dir: 1, look: 'ahead' }; at.abel = { x: 452, dir: -1, hold: 'staff', hand: [3, -13] }; break;
      case '4:8':
        // they walk into the field talking; Cain rises up against him; Abel falls among the grain
        at.cain = { x: 286, dir: 1 };
        at.abel = { x: ABEL_FALLS, dir: -1, hand: v > 2.5 && v < 4 ? [6, -18] : null };
        if (v > 4 && v < 5) at.cain.pose = 'raise';
        if (v >= 5) { at.abel.pose = 'lie'; at.abel.blink = true; at.cain.look = 'down'; }
        break;
      case '4:9': at.cain = { x: 340, dir: 1, hand: [5, -16] }; break;
      case '4:10': at.cain = { x: 336, dir: -1, look: 'down' }; break;
      case '4:11': at.cain = { x: 336, dir: -1, look: 'down', hand: [4, -15] }; break;
      case '4:12': at.cain = { x: 332, pose: 'kneel', dir: -1, look: 'down' }; break;
      case '4:13': at.cain = { x: 332, pose: 'kneel', dir: -1, look: 'down', hand: [2, -6] }; break;
      case '4:14': at.cain = { x: 340, dir: 1, look: 'ahead' }; break;
      case '4:15': at.cain = { x: 340, dir: -1, look: 'up' }; break;
      case '4:16': at.cain = { x: 640, dir: 1 }; break;
      case '4:17': at.cain = { x: 690, dir: 1, hand: [7, -18] }; at.cainwife = { x: 712, dir: -1, hold: 'baby', hand: [3, -15] }; break;
      case '4:18': at.cain = { x: 676, dir: 1, look: 'up' }; at.cainwife = { x: 696, dir: -1 }; break;
      default:
        if (s.reached('4:19') && !s.reached('4:25')) {
          at.lamech = { x: 760, dir: 1 };
          at.adah = { x: 744, dir: 1 };
          at.zillah = { x: 778, dir: -1 };
          if (s.reached('4:20')) at.jabal = { x: 916, dir: 1, hold: 'staff', hand: [3, -13] };
          if (s.reached('4:21')) at.jubal = { x: 862, pose: 'sit', dir: 1, hand: [5 + (Math.sin(s.now * 5) > 0 ? 1 : 0), -11] };
          if (s.reached('4:22')) { at.tubalcain = { x: 812, pose: 'work', dir: 1, hold: 'hammer' }; at.naamah = { x: 798, dir: 1 }; }
          if (s.reached('4:23')) {
            at.lamech = { x: 768, dir: -1, hand: [6, -20] };
            at.adah = { x: 744, dir: 1, look: 'up' };
            at.zillah = { x: 754, dir: 1, look: 'up' };
          }
          if (c === '4:24') Object.assign(at.lamech, { pose: 'raise', hand: null });
        }
        if (c === '4:25') {
          at.adam = { ...home, x: 94, dir: 1 };
          at.eve = { ...home, x: 112, dir: 1, hold: 'baby', hand: [3, -15], look: 'ahead' };
        }
        if (c === '4:26') {
          at.adam = { ...home, x: 132, pose: 'kneel', dir: 1, look: 'up' };
          at.eve = { ...home, x: 118, pose: 'kneel', dir: 1, look: 'up' };
          at.seth = { x: 154, dir: 1, hold: 'baby', hand: [3, -15], look: 'up' };
        }
    }
    // Abel lies where he fell until time moves on
    if (s.reached('4:9') && !s.reached('4:17')) at.abel = { x: ABEL_FALLS, pose: 'lie', dir: -1, blink: true };
    return at;
  }
  // where each person is first seen, so nobody walks in from the edge of the world when they appear
  const START = { adam: 94, eve: 112, seth: 154, abel: 452, cain: 236, cainwife: 712, adah: 744, lamech: 760, zillah: 778, naamah: 798, tubalcain: 812, jubal: 862, jabal: 916 };
  const CAST = Object.keys(START);

  // The city of Enoch: built house by house as the generations pass.
  const HOUSES = [
    { x: 716, w: 40, h: 34, at: '4:17', after: 1 },
    { x: 668, w: 34, h: 30, at: '4:18', after: 0.5 },
    { x: 760, w: 44, h: 38, at: '4:18', after: 2 },
    { x: 630, w: 30, h: 26, at: '4:18', after: 3.5 },
    { x: 808, w: 34, h: 30, at: '4:18', after: 5 },
    { x: 598, w: 26, h: 22, at: '4:19', after: 0.5 },
  ];
  const TENTS = [{ x: 950, w: 40, h: 24 }, { x: 994, w: 34, h: 20 }];
  const FORGE = 826, HARP = 862;

  function paintHouse(L, w, h, seed) {
    const T = PAL.terra;
    for (let y = 3; y < h; y++)
      for (let x = 0; x < w; x++) {
        const course = Math.floor((y - 3) / 3), joint = (y - 3) % 3 === 2 || (x + course * 3) % 6 === 0;
        const n = vnoise(x * 0.4, y * 0.4, seed);
        L.put(x, y, x === w - 1 ? T[3] : joint ? T[2] : n > 0.6 ? T[0] : T[1]);
      }
    for (let x = 0; x < w; x++) L.put(x, 2, PAL.wood[2]);
    for (let x = 1; x < w; x += 4) L.put(x, 1, PAL.wood[3]); // roof beam ends
    const door = Math.floor(w * 0.3);
    for (let y = h - 18; y < h; y++) for (let x = door; x < door + 6; x++) if (!(y === h - 18 && (x === door || x === door + 5))) L.put(x, y, PAL.wood[4]);
    for (let y = h - 26; y < h - 23; y++) for (let x = w - 10; x < w - 7; x++) L.put(x, y, PAL.wood[4]);
    return door;
  }

  function paintTent(L, w, h) {
    const W = PAL.wood;
    for (let y = 0; y < h; y++) {
      const half = (y / h) * (w / 2);
      for (let x = Math.round(w / 2 - half); x <= w / 2 + half; x++) L.put(x, y, Math.floor(x / 3) % 2 ? W[3] : W[4]);
    }
    for (let y = h - 7; y < h; y++) for (let x = Math.round(w / 2) - 2; x <= w / 2 + 2; x++) L.put(x, y, PAL.ink);
  }

  const EARTH = [0xc8a47a, 0xae8a64, 0x93724f, 0x765a40];

  function paintGround(L) {
    const G = PAL.green, S = PAL.stone;
    D.paintTerrain(L, 'dry', HORIZON - 4, HORIZON, {
      seed: 7,
      color(x, wy, d, n) {
        // Abel's pasture, and thin grass around the shelter
        const pasture = clamp(1 - Math.abs(x - 470) / 90, 0, 1) + clamp(1 - Math.abs(x - 90) / 110, 0, 1) * 0.7;
        if (pasture > bayer(x, wy) + 0.15) return n > 0.6 ? G[2] : n > 0.35 ? G[3] : G[4];
        // stony ground toward Nod
        if (x > 580 && vnoise(x * 0.2, wy * 0.4, 12) > 0.72 - (x - 580) / 2000) return d < 2 ? S[1] : n > 0.5 ? S[2] : S[3];
        // plain earth: muted ochre, fine-grained, with sparse dry grass
        const fine = vnoise(x * 0.12, wy * 0.32, 21) * 0.75 + n * 0.25 + (bayer(x, wy) - 0.5) * 0.06 - d / 160;
        if (h2(x, wy) < 0.035) return d < 30 ? PAL.honey[2] : PAL.green[3];
        return fine > 0.62 ? EARTH[0] : fine > 0.42 ? EARTH[1] : fine > 0.22 ? EARTH[2] : EARTH[3];
      },
    });
    // thorns and thistles (3:18) in the dry ground
    for (let i = 0; i < 90; i++) {
      const x = Math.floor(h2(i, 51) * L.w), y = 6 + Math.floor(h2(i, 52) * (L.h - 8));
      if (Math.abs(x - 470) < 70 || (x > FIELD[0] - 6 && x < FIELD[1] + 6) || x < 150) continue;
      const hgt = 2 + Math.floor(h2(i, 53) * 4);
      for (let j = 0; j < hgt; j++) { L.put(x, y - j, PAL.wood[3]); if (j % 2) L.put(x + (j % 4 === 1 ? 1 : -1), y - j, PAL.wood[2]); }
    }
  }

  function paintField(L) {
    for (let x = 0; x < L.w; x++)
      for (let y = 0; y < L.h; y++) {
        const rag = h2(y, 33) * 4;
        if (x < rag + 2 || x > L.w - 3 - rag || (y === 0 && h2(x, 34) < 0.5)) continue;
        const furrow = (y + Math.floor(x * 0.05)) % 4;
        L.put(x, y, furrow === 0 ? EARTH[3] : furrow === 1 ? PAL.terra[3] : EARTH[2]);
      }
  }

  // Grain across the whole depth of the field: short stalks in the far rows, taller near the front,
  // in clumps. The layer's top 12 rows are room for the stalks of the farthest row.
  function paintGrain(L, ripe) {
    const cols = ripe ? [PAL.honey[2], PAL.honey[3], PAL.honey[1]] : [PAL.green[2], PAL.green[3], PAL.green[1]];
    for (let base = 13; base < L.h; base += 3) {
      const near = (base - 13) / (L.h - 13);
      for (let x = 2; x < L.w - 2; x++) {
        const clump = vnoise(x * 0.18, base * 0.3, 63);
        if (h2(x, base * 7 + 64) > 0.2 + clump * 0.45) continue;
        const hgt = Math.round((ripe ? 2 + near * 4 : 1 + near * 2) + clump * (ripe ? 3 : 1) + h2(x, base + 61) * 1.5), lean = h2(x, base + 62) < 0.3 ? 1 : 0;
        for (let j = 0; j < hgt; j++) L.put(x + (j > hgt / 2 ? lean : 0), base - j, j > hgt - 3 ? cols[2] : (x + base) % 3 ? cols[0] : cols[1]);
      }
    }
  }

  function paintAltar(L, seed) {
    const S = PAL.stone;
    for (const [x, y, rx, ry] of [[9, 12, 9, 3], [8, 8, 7, 3], [10, 5, 6, 2.5]])
      L.ellipse(x, y, rx, ry, (px, py) => (vnoise(px * 0.6, py * 0.6, seed) > 0.55 ? S[1] : py > y ? S[3] : S[2]));
  }

  function paintShelter(L) {
    const W = PAL.wood;
    L.line(4, L.h - 1, 22, 2, W[3], 1); L.line(40, L.h - 1, 22, 2, W[3], 1);
    for (let y = 3; y < L.h - 1; y++) {
      const half = (y / L.h) * 21;
      for (let x = Math.round(22 - half); x <= 22 + half; x++) {
        const n = vnoise(x * 0.5, y * 0.9, 41), edge = x > 22 + half - 2;
        L.put(x, y, edge ? PAL.honey[3] : n > 0.6 ? W[2] : n > 0.3 ? W[3] : W[4]);
      }
    }
    for (let y = L.h - 10; y < L.h; y++) for (let x = 18; x <= 26; x++) L.put(x, y, PAL.ink);
  }

  function drawFire(P, x, y, size, t) {
    for (let i = 0; i < 5 * size; i++) {
      const fx = x + Math.sin(i * 2.3 + t * 9) * size * 1.6, fy = y - h2(i, Math.floor(t * 12)) * size * 5;
      P.glow(fx, fy, fy < y - size * 3 ? [1, 0.5, 0.15] : [1, 0.85, 0.45], 1);
    }
  }

  D.scene({
    id: 'cain-abel',
    textArea: 'top',
    verses: {
      '4:1': 'Rose dawn outside a brush shelter east of Eden. Eve holds her newborn son; Adam bends close.',
      '4:2': 'Years on: Cain works the furrows of his field, and Abel stands with his sheep in the pasture beyond.',
      '4:3': 'Amber afternoon. Cain kneels at his altar with sheaves of his grain and a small fire.',
      '4:4': 'Abel kneels at his own altar. Light falls on his offering, and its fire rises bright.',
      '4:5': 'Clouds cover the sky. Cain’s fire smoulders; he turns away, head down.',
      '4:6': 'A light comes near Cain where he stands alone.',
      '4:7': 'At his feet a shadow gathers and crouches.',
      '4:8': 'Under a storm sky the brothers walk into the field, talking. Cain rises up against Abel, and Abel falls among the grain.',
      '4:9': 'Ash-coloured dusk. The light returns; Cain stands apart, hands open.',
      '4:10': 'He turns toward the field. Where Abel lies, the ground stirs and glows dully.',
      '4:11': 'He looks at his hand.',
      '4:12': 'He kneels at the edge of his field, and the grain withers.',
      '4:13': 'He bows to the ground.',
      '4:14': 'He stands and looks out east over the empty, thorny land.',
      '4:15': 'He looks up into the light, and a mark is set on him: a small light on his brow.',
      '4:16': 'Night. Cain walks east, alone, the mark faintly lit, into the land of Nod.',
      '4:17': 'Firelight in Nod. Cain’s wife holds their son Enoch, and the first house of a city rises.',
      '4:18': 'The generations pass: house after house goes up, each door warm with fire.',
      '4:19': 'Lamech stands among the houses with his two wives, Adah and Zillah.',
      '4:20': 'Beyond the houses, Jabal tends cattle by dark tents.',
      '4:21': 'Jubal sits plucking a harp.',
      '4:22': 'Tubal-cain hammers at a glowing forge, sparks flying; his sister Naamah watches.',
      '4:23': 'Lamech turns to his wives and speaks; they look up at him.',
      '4:24': 'He raises his arm in a boast, and the forge flares behind him.',
      '4:25': 'Clear dawn back at the shelter. Eve holds another son, Seth, and looks out toward the field.',
      '4:26': 'Seth, grown, holds his own son Enos. With Adam and Eve he kneels at a new altar, and light comes down on it.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4); paintGround(ground);
      const farHills = k.layer(720, 44);
      D.paintHills(farHills, true, { phase: 4.2, ripple: 0.05 });
      const hills = k.layer(820, 40);
      D.paintHills(hills, false, { phase: 3, ripple: 0.045, height: 30, color: (x, y) => (x < 200 ? (vnoise(x * 0.08, y * 0.2, 5) > 0.55 ? PAL.green[4] : PAL.green[5]) : vnoise(x * 0.08, y * 0.2, 8) > 0.55 ? PAL.terra[2] : PAL.stone[3]) });
      const field = k.layer(FIELD[1] - FIELD[0], 26); paintField(field);
      const young = k.layer(FIELD[1] - FIELD[0], 38); paintGrain(young, false);
      const ripe = k.layer(FIELD[1] - FIELD[0], 38); paintGrain(ripe, true);
      const shelter = k.layer(44, 28); paintShelter(shelter);
      const altars = { cain: k.layer(20, 16), abel: k.layer(20, 16), home: k.layer(20, 16) };
      paintAltar(altars.cain, 3); paintAltar(altars.abel, 4); paintAltar(altars.home, 5);
      const houses = HOUSES.map((hs, i) => { const L = k.layer(hs.w, hs.h); return { ...hs, L, door: paintHouse(L, hs.w, hs.h, 70 + i) }; });
      const tents = TENTS.map((tn) => { const L = k.layer(tn.w, tn.h); paintTent(L, tn.w, tn.h); return { ...tn, L }; });
      const olive = D.paintTree(k, 'olive', 81, 0.75);
      return { ground, farHills, hills, field, young, ripe, shelter, altars, houses, tents, olive, stars: D.makeStars(240, 560, 160), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, c = s.cur;
      const sky = skyName(s);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', cameraFor(c), c === '4:16' ? 9 : 7));
      f.haze = 0.1;

      if (SUN[sky]) { const [sx, sy] = s.track('sun', SUN[sky], 4); D.drawSun(f, sx, sy); }
      D.drawStars(f, t, A.stars, night);
      // a thin moon over Nod
      const moon = s.track('moon', s.reached('4:16') && !s.reached('4:25') ? 1 : 0, 3);
      if (moon > 0.01) {
        const sk = f.at(0.04, { sky: true, reveal: moon });
        for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) if (Math.hypot(x, y) <= 6 && Math.hypot(x - 3, y - 1) > 5) sk.put(420 + x, 52 + y, PAL.blue[0]);
      }

      f.layer(A.farHills, 0.3, { y: HORIZON - 40 });
      // far to the west, the flaming sword at the gate of Eden, a glint when the light is low
      const W = f.at(0.3);
      const glint = (0.4 + night * 0.8) * (0.7 + 0.3 * Math.sin(t * 6));
      W.glow(40, HORIZON - 9, [1, 0.6, 0.2], glint); W.glow(41, HORIZON - 10, [1, 0.8, 0.4], glint * 0.8); W.glow(39, HORIZON - 8, [1, 0.5, 0.15], glint * 0.6);
      f.layer(A.hills, 0.6, { y: HORIZON - 32 });
      f.layer(A.ground, 1, { y: HORIZON - 4 });

      // home: an olive, the shelter, and (4:26) the new altar
      f.layer(A.olive, 1, { x: 22 - A.olive.w / 2, y: FEET - A.olive.h + 2 });
      f.layer(A.shelter, 1, { x: 40, y: FEET - 26 });
      const homeAltar = s.p('4:26', 2);
      if (homeAltar > 0) f.layer(A.altars.home, 1, { x: ALTAR.home - 10, y: FEET - 15, reveal: homeAltar, seed: 3 });

      // Cain's field: young grain, then ripe, withering after the curse (4:12)
      f.layer(A.field, 1, { x: FIELD[0], y: FEET - 18 });
      const P = f.at(1);

      // the altars and their fires (4:3 to 4:7)
      const altarsUp = s.track('altars', s.reached('4:3') && !s.reached('4:8') ? 1 : 0, 2);
      if (altarsUp > 0.01) {
        f.layer(A.altars.cain, 1, { x: ALTAR.cain - 10, y: FEET - 15, reveal: altarsUp, seed: 1 });
        f.layer(A.altars.abel, 1, { x: ALTAR.abel - 10, y: FEET - 15, reveal: altarsUp, seed: 2 });
        const AP = f.at(1, { reveal: altarsUp });
        // Cain's sheaves on his altar
        for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) AP.put(ALTAR.cain - 4 + i * 2, FEET - 14 - j, j > 2 ? PAL.honey[1] : PAL.honey[3]);
        const cainFire = s.track('cainFire', !s.reached('4:5') ? 1 : 0.35, 2), abelFire = s.track('abelFire', s.reached('4:4') ? (s.reached('4:5') ? 1.6 : 2) : 0.6, 2);
        drawFire(AP, ALTAR.cain + 4, FEET - 14, cainFire, t);
        drawFire(AP, ALTAR.abel, FEET - 14, abelFire, t + 3);
        f.light(ALTAR.cain + 4, FEET - 16, 28 + cainFire * 10, 0.4 * cainFire * altarsUp, 1);
        f.light(ALTAR.abel, FEET - 18, 30 + abelFire * 18, 0.45 * abelFire * altarsUp, 1);
      }

      // Abel's flock, grazing, still there after he is gone
      const flock = s.track('flock', s.reached('4:2') && !s.reached('4:16') ? 1 : 0, 2.5);
      if (flock > 0.01) {
        const FP = f.at(1, { reveal: flock });
        for (let i = 0; i < 6; i++) {
          const x = 432 + i * 15 + Math.round(Math.sin(t * 0.15 + i * 2) * 5), y = FEET - 4 + (i % 3) * 5;
          D.creature(FP, 'sheep', x, y, { dir: i % 2 ? 1 : -1, pose: Math.sin(t * 0.3 + i) > -0.2 ? 'graze' : null });
        }
      }

      // the city of Enoch
      for (const hs of A.houses) {
        const up = s.reached(hs.at) ? smooth(clamp((s.since(hs.at) - hs.after) / 2.5, 0, 1)) : 0;
        if (up <= 0) continue;
        f.layer(hs.L, 1, { x: hs.x, y: FEET - hs.h + 2, grow: up });
        if (up > 0.9 && night > 0.3) {
          const HP = f.at(1);
          // firelight inside, brightest low in the doorway
          for (let y = FEET - 16; y < FEET + 1; y++) for (let x = hs.x + hs.door + 1; x < hs.x + hs.door + 5; x++)
            if (y > FEET - 10 || (x + y) % 2) HP.glow(x, y, [1, 0.6, 0.25], (0.45 + 0.2 * Math.sin(t * 3 + hs.x)) * (y > FEET - 8 ? 1.2 : 0.7));
          for (let y = FEET - hs.h + 6; y < FEET - hs.h + 9; y++) for (let x = hs.x + hs.w - 10; x < hs.x + hs.w - 7; x++) HP.glow(x, y, [1, 0.7, 0.35], 0.55);
          f.light(hs.x + hs.door + 3, FEET - 5, 30, 0.5, 1);
        }
      }
      const tents = s.p('4:20', 3);
      if (tents > 0) for (const tn of A.tents) {
        f.layer(tn.L, 1, { x: tn.x, y: FEET - tn.h + 1, reveal: tents, seed: 4 });
        f.light(tn.x + tn.w / 2, FEET - 4, 36, 0.6 * tents, 1);
      }
      if (tents > 0) {
        const OP = f.at(1, { reveal: tents });
        D.creature(OP, 'ox', 900, FEET + 6, { dir: 1, pose: 'graze' });
        D.creature(OP, 'ox', 958, FEET + 10, { dir: -1, pose: Math.sin(t * 0.4) > 0 ? 'graze' : null });
      }
      // the hearth at the heart of the city, lit when the first house stands (4:17)
      const hearth = s.reached('4:17') && !s.reached('4:25') ? s.p('4:17', 3) : 0;
      if (hearth > 0) {
        const HP = f.at(1, { reveal: hearth });
        HP.ellipse(HEARTH, FEET + 4, 5, 2, PAL.stone[3]);
        drawFire(HP, HEARTH, FEET + 3, 1.1, t + 5);
        f.light(HEARTH, FEET - 4, 70, 0.75 * hearth * (0.9 + 0.1 * Math.sin(t * 7)), 1);
      }
      // the forge (4:22): a stone hearth, its fire, and a flare when Lamech boasts (4:24)
      const forge = s.p('4:22', 2);
      if (forge > 0) {
        const FP = f.at(1, { reveal: forge });
        FP.ellipse(FORGE, FEET - 2, 7, 4, PAL.stone[3]); FP.ellipse(FORGE, FEET - 4, 5, 2, PAL.stone[2]);
        const flare = 1 + s.p('4:24', 0.6) * (1 - D.window(s.since('4:24'), 0.6, 3)) * 1.5;
        drawFire(FP, FORGE, FEET - 5, 1.3 * flare, t);
        f.light(FORGE, FEET - 8, 46 * flare, 0.8 * forge * flare, 1);
      }
      // Jubal's harp (4:21)
      const harp = s.p('4:21', 2);
      if (harp > 0) {
        const HP = f.at(1, { reveal: harp });
        HP.line(HARP + 5, FEET - 3, HARP + 8, FEET - 15, PAL.wood[2], 1);
        HP.line(HARP + 11, FEET - 3, HARP + 12, FEET - 14, PAL.wood[2], 1);
        HP.line(HARP + 8, FEET - 15, HARP + 12, FEET - 14, PAL.wood[1], 1);
        for (let i = 0; i < 3; i++) HP.line(HARP + 7 + i, FEET - 12, HARP + 7 + i, FEET - 4, PAL.cream, 1);
      }

      // the people
      const cast = castFor(s);
      for (const who of CAST) {
        const want = cast[who];
        const shown = s.track(`${who}Shown`, want ? 1 : 0, 1.6);
        const target = want ? want.x : A.mem[`${who}Target`] ?? START[who];
        const step = D.walk(s, A.mem, who, target, who === 'cain' && c === '4:16' ? { pace: 40, max: 9 } : c === '4:8' ? { max: 3 } : {});
        if (shown <= 0.01 || !want) continue;
        // anyone still on their way walks there, even to lie down: nothing slides
        const pose = step.walking ? 'walk' : want.pose || 'stand';
        const opts = { ...want, who, pose, dir: pose === 'walk' ? step.dir || want.dir : want.dir, frame: t * 4 + who.length,
          blink: want.blink || ((t + who.length * 0.7) % 4.6) < 0.12, wind: Math.sin(t * 0.9) * (c === '4:8' ? 1.6 : 0.6) };
        if (pose === 'walk') { opts.hand = want.hold === 'baby' ? want.hand : null; }
        D.person(f.at(1, { reveal: shown }), Math.round(step.x), FEET, opts);
        // the mark set on Cain (4:15): a small light on his brow from then on
        if (who === 'cain' && s.reached('4:15')) {
          const mark = s.p('4:15', 2), drop = pose === 'kneel' ? 6 : pose === 'walk' && Math.floor(opts.frame) % 2 ? -1 : 0;
          P.glow(Math.round(step.x) + opts.dir, FEET - 25 + drop, [1, 0.85, 0.55], mark);
          f.light(step.x, FEET - 24, 14, 0.4 * mark, 1);
          A.mark = [Math.round(step.x) + opts.dir, FEET - 25 + drop, mark];
        }
      }

      // the grain stands in front of whoever is in the field
      const wind = c === '4:8' ? 2 : 0.7, sway = Math.round(Math.sin(t * (1.2 + wind)) * wind * 0.8);
      const ripe = s.p('4:3', 3);
      const withered = s.track('wither', s.reached('4:12') && !s.reached('4:17') ? 1 : 0, 3); // the curse on Cain's tilling, while he is there
      const tint = withered > 0 ? [lerp(1, 0.72, withered), lerp(1, 0.58, withered), lerp(1, 0.5, withered)] : null;
      if (ripe < 1) f.layer(A.young, 1, { x: FIELD[0] + sway, y: FEET - 30 });
      if (ripe > 0) f.layer(A.ripe, 1, { x: FIELD[0] + sway, y: FEET - 30, reveal: ripe, seed: 6, tint });

      // the presence of the LORD, as light: never a figure
      const near = c === '4:4' ? ALTAR.abel : c === '4:6' || c === '4:7' ? 330 : s.reached('4:9') && !s.reached('4:16') ? 372 : c === '4:26' ? ALTAR.home : null;
      const voice = s.track('voice', near !== null ? 1 : 0, 2);
      if (near !== null) A.voiceX = s.track('voiceX', near, 2);
      if (voice > 0.01) f.light(A.voiceX, FEET - 26, 70, voice * 0.75, 1);
      A.voice = voice;
    },

    post(f, s, A) {
      const t = s.now, c = s.cur;
      // a soft halo around the mark on Cain's brow, so it reads at a glance
      if (A.mark && s.reached('4:15')) {
        const [mx, my, k] = A.mark, sx = f.sx(mx, 1), pulse = k * (0.75 + 0.25 * Math.sin(t * 2.2));
        for (const [dx, dy, a] of [[0, -1, 0.5], [-1, 0, 0.5], [1, 0, 0.5], [0, 1, 0.3], [0, -2, 0.2], [-2, 0, 0.15], [2, 0, 0.15]])
          f.add(sx + dx, my + dy, 0.5 * a * pulse, 0.42 * a * pulse, 0.25 * a * pulse);
      }
      A.mark = null;
      // the presence: motes, and a shaft of light on an accepted offering (4:4, 4:26)
      if (A.voice > 0.01) {
        const vx = f.sx(A.voiceX, 1);
        for (let i = 0; i < 24; i++) {
          const a = t * 0.6 + i * 0.7, r = 8 + (i % 5) * 6;
          if (Math.sin(t * 2 + i) > 0) f.add(vx + Math.cos(a) * r, FEET - 30 + Math.sin(a * 1.3) * r * 0.7, 0.5 * A.voice, 0.42 * A.voice, 0.2 * A.voice);
        }
        const shaft = s.track('shaft', c === '4:4' || c === '4:26' ? 1 : 0, 2);
        if (shaft > 0.01)
          for (let y = 0; y < FEET - 6; y++) {
            const half = 6 + y * 0.04;
            for (let x = Math.round(vx - half); x <= vx + half; x++) if ((1 - Math.abs(x - vx) / half) * shaft * 0.75 > bayer(x, y)) f.blend(x, y, PAL.honey[0], 0.24);
          }
      }
      // smoke from the altars
      const altarsUp = s.track('altarsSmoke', s.reached('4:3') && !s.reached('4:8') ? 1 : 0, 2);
      if (altarsUp > 0.01)
        D.particles(t, 0.12, 5, (i, age, k) => {
          const cain = i % 2 === 0, x0 = f.sx(cain ? ALTAR.cain + 4 : ALTAR.abel, 1);
          const drift = s.reached('4:5') && cain ? age * 9 : age * 1.5;
          f.puff(x0 + drift + Math.sin(age * 2 + i) * 2, FEET - 18 - age * (cain && s.reached('4:5') ? 3 : 9), 1.5 + k * 3, 0.3 * (1 - k) * altarsUp, PAL.stone[1]);
        });
      // sin crouching at the door (4:7): a shadow that gathers at Cain's feet and breathes
      const sin = s.track('sin', c === '4:7' ? 1 : 0, 2);
      if (sin > 0.01) {
        const cx = f.sx(284, 1), breathe = 1 + 0.12 * Math.sin(t * 1.6);
        for (let y = FEET - 9; y <= FEET + 3; y++)
          for (let x = cx - 14; x <= cx + 14; x++) {
            const dx = (x - cx) / 14, hump = 1 - Math.pow((x - cx + 4) / 8, 2);
            const top = FEET + 1 - Math.max(0, hump) * 8 * breathe - (1 - dx * dx) * 2;
            if (y >= top && (1 - dx * dx) * sin * 0.9 > bayer(x, y) * 0.8) f.blend(x, y, [0.06, 0.04, 0.06], 0.75);
          }
      }
      // the voice of his brother's blood from the ground (4:10): the earth where he lies stirs
      const cry = s.track('cry', c === '4:10' ? 1 : 0, 1.5);
      if (cry > 0.01) {
        const ax = f.sx(ABEL_FALLS, 1);
        const pulse = (0.5 + 0.5 * Math.sin(t * 2.4)) * cry;
        for (let i = 0; i < 40; i++) {
          const a = h2(i, 91) * TAU, r = Math.sqrt(h2(i, 92)) * 16;
          f.add(ax + Math.cos(a) * r, FEET + 2 + Math.sin(a) * r * 0.3, 0.34 * pulse, 0.1 * pulse, 0.04 * pulse);
        }
        D.particles(t, 0.15, 2.5, (i, age, k) => f.blend(ax + (h2(i, 3) - 0.5) * 24, FEET - age * 8, PAL.terra[2], 0.6 * (1 - k) * cry));
      }
      // sparks from Tubal-cain's hammer (4:22 on), more when the forge flares (4:24)
      const forge = s.p('4:22', 2);
      if (forge > 0 && !s.reached('4:25')) {
        const fx = f.sx(FORGE, 1);
        D.particles(t, c === '4:24' ? 0.02 : 0.06, 0.9, (i, age, k) => {
          const a = -Math.PI / 2 + (h2(i, 7) - 0.5) * 2.4, v = 14 + h2(i, 8) * 16;
          f.add(fx + Math.cos(a) * v * age, FEET - 6 + Math.sin(a) * v * age + age * age * 30, forge * (1 - k), forge * 0.55 * (1 - k), forge * 0.15 * (1 - k));
        });
      }
      // dust blown across the field in the storm (4:8)
      const storm = s.track('stormDust', c === '4:8' ? 1 : 0, 2);
      for (let i = 0; i < 40 && storm > 0.01; i++) {
        const x = ((h2(i, 1) * 560 + t * (50 + h2(i, 2) * 40)) % 560) - 40, y = 150 + h2(i, 3) * 110 + Math.sin(t * 2 + i) * 6;
        f.blend(x, y, PAL.sand[1], 0.5 * storm);
      }
    },
  });
})(globalThis.Diorama);
