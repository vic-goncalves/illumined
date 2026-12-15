// Exodus 15:1-21. Morning on the east shore of the Red sea. Moses and the children of Israel sing: the
// horse and his rider has he thrown into the sea; the depths covered them, they sank as a stone; the floods
// stood upright as a heap; the enemy said, I will pursue; you blew with your wind and the sea covered them.
// Who is like you? You led your people; the nations shall hear and be still as a stone, till your people
// pass over; you shall plant them in the mountain of your inheritance. Then Miriam the prophetess takes a
// timbrel, and all the women go out after her with timbrels and dances.
// Its own: turquoise and gold, from behind the singers. We stand at the back of the crowd and look past
// Moses on his granite boulder to a reef sea, pale turquoise over the coral, and the far mountains of Egypt
// gold in the morning; the sea answers the song (a shield sinking, a heap of water, a gust). Then a ring of
// women dancing on the sand, close.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, clamp, mixc, lerp } = D;
  const n_ = (c) => Number(c.split(':')[1]);

  const SKIES = {
    dawn: { cols: [0x6a7eb0, 0x9aa6c4, 0xe6c6b0, 0xf6c8a0, 0xfad4a8], amb: [1.0, 0.88, 0.8] },
    morning: { cols: [0x5c96d0, 0x8ab6dc, 0xc4dce4, 0xeee6d0, 0xf8e8c8], amb: [1.04, 0.98, 0.9] },
    cloudy: { cols: [0x6a7c98, 0x8e9cb0, 0xb8c0c4, 0xd6d4c8, 0xe4dcc8], amb: [0.88, 0.88, 0.92] },
    gold: { cols: [0x5a8cc8, 0x88b0d8, 0xd0dcd8, 0xf4e4c0, 0xfadcac], amb: [1.08, 0.98, 0.86] },
    bright: { cols: [0x4c8ed0, 0x7ab0e0, 0xb4d8ec, 0xe4f0ec, 0xf4f0e0], amb: [1.06, 1.02, 0.96] },
  };
  const skyOf = (n) => (n === 1 ? 'dawn' : n === 9 || n === 10 ? 'cloudy' : n >= 17 && n <= 19 ? 'gold' : n >= 20 ? 'bright' : 'morning');

  const HZ = 104; // the far shore
  const shore = (x) => 196 + Math.sin(x / 50) * 3 + Math.sin(x / 13) * 1;
  function paintSea(k, W, top, bottom, seed) {
    const L = k.layer(W, bottom - top);
    for (let y = 0; y < L.h; y++) for (let x = 0; x < W; x++) {
      const p = y / L.h, reef = vnoise(x / 70, y / (2 + p * 6), seed) * 0.6 + p * 0.75;
      let c = mixc(0x2a5a8a, 0x2a8aa0, clamp(p * 1.6, 0, 1));
      if (reef > 0.95) c = 0x86d6cc; // pale water over the sand along the shore
      else if (reef > 0.86) c = 0x5ab8bc; // over the reef flat
      else if (reef > 0.8) c = 0x3a9aa8;
      if (reef > 0.8 && reef < 0.95 && vnoise(x / 4, y / 2, seed + 1) > 0.72) c = 0x4a7a7a; // coral heads at the reef's edge
      if ((y + Math.round(Math.sin(x / 9 + y) * 1.5)) % Math.round(3 + p * 9) === 0 && h2(x >> 2, y) > 0.55) c = mixc(c, 0xe8f4f4, 0.45);
      L.put(x, y, c);
    }
    return L;
  }
  function paintPlace(k, W, horizon, shoreAt, seed) {
    const hills = k.layer(W + 60, 50);
    D.paintRange(hills, { ridge: (x) => 18 + Math.sin(x / 70 + seed) * 8 + vnoise(x / 16, 0, seed) * 12 - (Math.abs(x - W * 0.6) < 50 ? 10 * (1 - Math.abs(x - W * 0.6) / 50) : 0), cols: [0xf0c8a0, 0xd8a488, 0xb08078, 0x8a6a70], foot: 0xe8d4c4, grain: 24, light: 1, seed: seed + 1 });
    const sea = paintSea(k, W + 60, horizon, 230, seed + 2);
    const beach = k.layer(W + 60, 270);
    D.paintLand(beach, { top: 0, line: (x) => shoreAt(x), seed: seed + 3, cols: [0xf0e2c0, 0xeadab4, 0xe2cea4, 0xd8c094, 0xccb284], marks: [['ripple', 14, [0xfaf0d8, 0xd2bc90, 0xb8a078]]] });
    return { hills, sea, beach };
  }
  function seaFoam(P, t, W, shoreAt, cam) {
    for (let x = Math.floor(cam) - 2; x < cam + 484 && x < W; x++) { const wash = Math.sin(t * 0.7 + x / 40) * 1.5; P.put(x, Math.round(shoreAt(x) - 1 + wash), 0xf4fafa); if (h2(x, Math.floor(t * 2)) > 0.6) P.put(x, Math.round(shoreAt(x) - 3 + wash), 0xc8ecec); }
  }

  // ================================================================ the song (15:1-19)
  const SW = 560, ROCK = 262;
  const FOLK = ['egyptwoman', 'amram', 'jochebed', 'son', 'daughter', 'shem', 'wife', 'lot', 'milcah', 'nahor', 'bilhah', 'jabal'];
  function paintRock(k) {
    const L = k.layer(80, 34);
    for (let y = 0; y < 34; y++) for (let x = 0; x < 80; x++) {
      const dx = (x - 40) / 40, top = 34 * (1 - Math.sqrt(Math.max(0, 1 - dx * dx * 1.1))) * 0.6 + 4 + vnoise(x / 6, 0, 1501) * 4;
      if (y < top) continue;
      const lit = -dx * 0.5 + (y - top) / -40 + vnoise(x / 5, y / 4, 1502) * 0.4;
      L.put(x, y, lit > 0.2 ? 0xd08a6a : lit > -0.15 ? 0xa8664e : lit > -0.45 ? 0x7e4a3e : 0x5a3430);
      if (h2(x, y) > 0.94) L.put(x, y, 0xe8c0a8); // the feldspar in the granite
    }
    return L;
  }
  function song(f, s, A, t, v, n) {
    const cam = s.track('scam', n === 13 ? 70 : n >= 14 && n <= 17 ? 20 : 40, 4);
    f.camera(cam);
    D.shine(f, 470, n === 1 ? 230 : 300, { r: 12, halo: 0 }); // the sun is behind us, low in the east
    f.layer(A.S.hills, 0.4, { x: -30, y: HZ - 48 });
    f.layer(A.S.sea, 0.9, { x: -30, y: HZ });
    const P = f.at(0.9, { shadow: false });
    // the floods stood upright as a heap (15:8), and sank back (15:9-10)
    const heap = s.track('heap', n === 8 ? 1 : 0, n === 8 ? 3 : 2.5);
    if (heap > 0.01) {
      const cx = 330, base = 150, H = 80 * heap, w = 46;
      for (let dx = -w; dx <= w; dx++) {
        const u = dx / w, top = base - H * Math.pow(Math.cos(u * Math.PI / 2), 1.6);
        for (let y = Math.round(top); y < base; y++) { const d = (y - top) / Math.max(H, 1); P.put(cx + dx, y, y - top < 2 ? 0xf0fafa : u < -0.5 ? 0x5ab4c0 : d < 0.25 ? 0x8ad8d4 : mixc(0x3a9cb0, 0x2a6a90, d)); }
      }
    }
    // wreckage at the waterline: a wheel washing in (15:4), sinking into the sand (15:12); a shield going down (15:5)
    const shield = s.track('shield', n >= 5 ? 1 : 0, 5);
    if (shield < 0.99) { const sx = 190, sy = 180 + shield * 12, S = f.at(0.9, { reveal: 1 - shield * 0.8, shadow: false }).as('shield'); S.ellipse(sx, sy, 8, 4, mixc(0xd8b050, 0x3a9aa8, shield * 0.75)); S.ellipse(sx, sy, 3, 1.5, mixc(0x8a6a3a, 0x3a9aa8, shield * 0.75)); }
    f.layer(A.S.beach, 1, { x: -30 });
    seaFoam(f.at(1, { shadow: false }), t, SW + 30, shore, cam);
    D.place(f, A.rock, ROCK, 214);
    const W1 = s.track('wheel', n >= 4 && n < 12 ? 1 : 0, 3), sunk = s.track('sunk', n >= 12 ? 1 : 0, 4);
    if (W1 > 0.01 || sunk < 0.99) {
      const wx = 186, wy = 200 + Math.round(sunk * 8), Q = f.at(1, { reveal: Math.max(W1, 0.001) * (1 - sunk * 0.9) }).as('wheel');
      for (let a = 0; a < 40; a++) { const ang = a / 40 * Math.PI * 2, x = wx + Math.cos(ang) * 7, y = wy - 7 + Math.sin(ang) * 3; if (y < wy + 1) Q.put(x, y, 0x6a4a32); }
      for (let a = 0; a < 6; a++) { const ang = a / 6 * Math.PI; Q.line(wx - Math.cos(ang) * 6, wy - 7 - Math.sin(ang) * 2.6, wx + Math.cos(ang) * 6, wy - 7 + Math.sin(ang) * 2.6, 0x8a6a4a, 1); }
    }
    // the crowd on the beach, facing the sea and Moses
    const F = f.at(1), hands = n === 1 || n === 11 || n === 18 || (n >= 2 && n <= 3 && v > 2);
    for (const c of A.crowd) {
      const dir = c.x < ROCK ? 1 : -1, o = { who: c.who, figure: 'crowd', dir, look: 'up', hand: hands && c.i % 3 !== 1 ? [6, -20] : null, wind: Math.sin(t + c.i) * (n === 10 ? 1 : 0.3), blink: (t + c.i) % 5 < 0.12 };
      D.person(c.s > 1 ? D.scaled(F, c.x, c.y, c.s) : F, c.x, c.y, o);
    }
    const at = {
      moses: { person: 'moses', x: ROCK, y: 188, dir: n === 13 || n === 19 ? 1 : -1, scale: 2, hold: 'staff', look: n === 11 || n === 18 ? 'up' : 'ahead',
        hand: { 1: [6, -22], 3: [5, -24], 5: [8, -8], 6: [8, -18], 8: [9, -14], 11: [6, -22], 12: [9, -10], 13: [9, -14], 17: [8, -20], 18: [6, -22], 19: [9, -12] }[n] ?? null },
      aaron: { person: 'aaron', x: ROCK - 34, y: 222, dir: 1, scale: 2, look: 'up', hand: n === 1 || n === 11 || n === 18 ? [7, -18] : null },
    };
    D.drawCast(f, s, A.sMem, at, { moses: ROCK, aaron: ROCK - 34 }, { wind: n === 10 ? 1 : 0.4 });
    // the near crowd, at our shoulders
    const N = f.at(1.15, { shadow: false });
    for (let i = 0; i < 8; i++) {
      if (i === 3 || i === 4) continue; // a gap in front of us, to see Moses through
      const x = 10 + i * 78 + Math.round(h2(i, 1505) * 24), y = 300 + Math.round(h2(i, 1506) * 12);
      D.person(D.scaled(N, x, y, 3), x, y, { who: FOLK[(i * 5) % FOLK.length], figure: 'crowd', dir: x < 240 + cam * 1.15 ? 1 : -1, look: 'up', hand: hands && i % 2 ? [6, -20] : null, wind: Math.sin(t * 0.8 + i) * (n === 10 ? 1 : 0.4) });
    }
    A.cam = cam; A.gust = s.track('gust', n === 10 ? 1 : 0, 1.5); A.still = s.track('still', n >= 14 && n <= 16 ? 1 : 0, 3); A.peak = s.track('peak', n === 17 ? 1 : 0, 3); A.path = s.track('path', n === 19 ? 1 : 0, 3);
  }

  // ================================================================ the dance (15:20-21)
  const DANCERS = ['jochebed', 'shiphrah', 'puah', 'zipporah', 'milcah', 'bilhah', 'leah', 'egyptwoman'];
  function timbrel(P, x, y) { P.ellipse(x, y, 3, 3, 0xe8d0a0); P.ellipse(x, y, 2, 2, 0xf4e4c0); P.put(x - 3, y, 0x8a6a4a); P.put(x + 3, y, 0x8a6a4a); P.put(x, y - 3, 0xc8a050); }
  function dance(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 470, 300, { r: 12, halo: 0 });
    f.layer(A.D.hills, 0.4, { x: -30, y: 120 - 48 });
    f.layer(A.D.sea, 0.9, { x: -30, y: 120 });
    f.layer(A.D.beach, 1, { x: -30 });
    seaFoam(f.at(1, { shadow: false }), t, 540, (x) => 182 + Math.sin(x / 50) * 3, 0);
    const ring = s.track('ring', n >= 20 && v > 0.6 ? 1 : n === 21 ? 1 : 0, 2.5), turn = t * (n === 21 ? 0.35 : 0.2);
    const beat = Math.floor(t * 2.4), bob = (i) => ((beat + i) % 2 ? -2 : 0);
    const B = f.at(1);
    for (let i = 0; i < 26; i++) { const x = 16 + i * 18 + Math.round(h2(i, 1540) * 8), y = 190 + Math.round(h2(i, 1541) * 8); D.person(B, x, y, { who: FOLK[i % FOLK.length], figure: 'crowd', dir: x < 240 ? 1 : -1, hand: (beat + i) % 2 ? [7, -14] : [5, -16], smile: true }); }
    const folk = [];
    for (let i = 0; i < DANCERS.length; i++) {
      const ang = turn + i / DANCERS.length * Math.PI * 2, x = 240 + Math.cos(ang) * 140 * ring, y = 230 + Math.sin(ang) * 24 * ring;
      folk.push({ i, x, y, dir: Math.sin(ang) > 0 ? -1 : 1, who: DANCERS[i] });
    }
    folk.sort((a, b) => a.y - b.y);
    const at = f.at(1, { reveal: clamp(ring * 1.5, 0, 1) });
    for (const d of folk) {
      const x = Math.round(d.x), y = Math.round(d.y) + bob(d.i), up = (beat + d.i) % 4 < 2;
      D.person(D.scaled(at, x, y, 2), x, y, { who: d.who, figure: 'crowd', dir: d.dir, pose: (beat + d.i) % 2 ? 'walk' : 'stand', frame: beat, hand: up ? [6, -22] : [8, -12], wind: Math.sin(t * 2 + d.i) * 0.8, smile: true });
      timbrel(at, x + d.dir * (up ? 12 : 16), y - (up ? 44 : 26));
    }
    // Miriam, near us, her timbrel high
    const my = 262 + (beat % 2 ? -2 : 0), mUp = n === 21 || v > 1.2;
    const M = f.at(1);
    D.person(D.scaled(M, 250, my, 3), 250, my, { who: 'miriam', dir: -1, old: true, hand: mUp ? [6, -22] : [8, -14], look: n === 21 ? 'up' : 'ahead', wind: Math.sin(t * 2) * 0.8, smile: true });
    timbrel(D.scaled(M.as('timbrel'), 250, my, 3), 250 - (mUp ? 6 : 8), my - (mUp ? 22 : 13));
    A.cam = 0;
  }

  D.scene({
    id: 'song',
    textArea: 'top',
    verses: {
      '15:1': 'Dawn on the east shore, behind the singing crowd. Moses on a granite boulder lifts his hand: I will sing unto the LORD, for he has triumphed gloriously.',
      '15:2': 'The sun comes up behind us and lights the far mountains: the LORD is my strength and song, and my salvation.',
      '15:3': 'Moses lifts his rod high: the LORD is a man of war; the LORD is his name.',
      '15:4': 'A broken chariot wheel washes in at the waterline: Pharaoh’s chariots and his host he has cast into the sea.',
      '15:5': 'A captain’s shield sinks through the clear water: the depths have covered them; they sank to the bottom as a stone.',
      '15:6': 'Your right hand, O LORD, is glorious in power; your right hand has dashed the enemy in pieces.',
      '15:7': 'In the greatness of your excellency you overthrew them; your wrath consumed them as stubble.',
      '15:8': 'Out in the bay the water heaps itself up and stands: with the blast of your nostrils the floods stood upright.',
      '15:9': 'The heap sinks back and a cloud comes over. The enemy said: I will pursue, I will overtake, I will divide the spoil.',
      '15:10': 'A gust runs over the sea and through the crowd: you blew with your wind, the sea covered them, they sank as lead.',
      '15:11': 'The sun again, and every hand is lifted: who is like you, O LORD, glorious in holiness, doing wonders?',
      '15:12': 'You stretched out your right hand, and the earth swallowed them: the wheel sinks into the sand.',
      '15:13': 'Moses turns to the people: in your mercy you have led forth the people you redeemed, to your holy habitation.',
      '15:14': 'The view goes out to the far mountains: the peoples shall hear and be afraid; sorrow shall take Philistia.',
      '15:15': 'The chiefs of Edom amazed, the mighty of Moab trembling, all Canaan melting away.',
      '15:16': 'Everything stills: fear and dread fall on them, still as a stone, till your people pass over.',
      '15:17': 'One far peak catches the light: you shall plant them in the mountain of your inheritance, the sanctuary your hands established.',
      '15:18': 'Gold morning over all of it: the LORD shall reign for ever and ever.',
      '15:19': 'Moses points across the water: the horse of Pharaoh went into the sea, but Israel went on dry land in the midst of it.',
      '15:20': 'Close on the sand: Miriam the prophetess takes a timbrel, and the women go out after her with timbrels and dances.',
      '15:21': 'The ring turns, and Miriam sings out: sing to the LORD, for he has triumphed gloriously; the horse and his rider he has thrown into the sea.',
    },

    setup(k) {
      const S = paintPlace(k, SW, HZ, shore, 1510), Dn = paintPlace(k, 480, 120, (x) => 182 + Math.sin(x / 50) * 3, 1520);
      // the singers on the beach: small near the water, larger toward us, in family knots with a space round the rock
      const crowd = [];
      for (let g = 0; g < 9; g++) {
        const gx = 40 + g * 58 + h2(g, 1507) * 20; if (Math.abs(gx - ROCK) < 40) continue;
        const gy = 204 + h2(g, 1508) * 34, size = 3 + Math.floor(h2(g, 1509) * 4);
        for (let j = 0; j < size; j++) { const i = g * 10 + j, y = Math.round(gy + (h2(i, 1510) - 0.5) * 8); crowd.push({ i, x: Math.round(gx + (j - size / 2) * (y > 224 ? 13 : 8)), y, s: y > 224 ? 2 : 1, who: FOLK[i % FOLK.length] }); }
      }
      crowd.sort((a, b) => a.y - b.y);
      return { S, D: Dn, rock: paintRock(k), sMem: {}, crowd };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = n >= 20 ? 'dance' : 'song';
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), where === 'song' ? HZ : 120, 3);
      f.haze = 0.08; f.wash = 0.5;
      (where === 'song' ? song : dance)(f, s, A, t, v, n);
      A.where = where;
    },

    post(f, s, A) {
      const t = s.now, hz = A.where === 'song' ? HZ : 120, bot = A.where === 'song' ? 194 : 180;
      // the sun glittering on the water
      D.particles(t, 0.004, 0.5, (i, age, u) => { const y = hz + 2 + Math.pow(h2(i, 2), 1.4) * (bot - hz - 4), x = h2(i, 1) * 480, a = Math.sin(u * Math.PI) * 0.6; f.add(x, y, a, a, a * 0.9); });
      if (A.where !== 'song') return;
      if (A.gust > 0.01) D.haze(f, t * 3, HZ + 10, 200, 0xf0f8f8, 0.18 * A.gust, 0.8);
      // cloud shadows going over the far ranges while the nations tremble (15:14-16)
      if (A.still > 0.01) for (let y = HZ - 40; y < HZ + 2; y++) for (let x = 0; x < 480; x++) { const sh = vnoise((x + A.cam * 0.4 + t * 8) / 60, y / 20, 1530); if (sh > 0.55 && !f.isSky(x, y)) f.blend(x, y, 0x3a3048, 0.35 * A.still); }
      // a far peak in a shaft of light (15:17)
      if (A.peak > 0.01) D.shaft(f, t, f.sx(SW * 0.6 - 30, 0.4), HZ - 34, 0.8 * A.peak, { spread: 26, lean: -10, color: [1, 0.86, 0.6] });
      // a road of light across the water (15:19)
      if (A.path > 0.01) for (let y = HZ + 2; y < 194; y++) { const half = 4 + (y - HZ) * 0.5, cx = 400 - A.cam * 0.9; for (let x = Math.round(cx - half); x < cx + half; x++) if (h2(x, y + Math.floor(t * 6)) > 0.55) f.add(x, y, 0.35 * A.path, 0.32 * A.path, 0.22 * A.path); }
    },
  });
})(globalThis.Diorama);
