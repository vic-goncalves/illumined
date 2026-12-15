// Exodus 3. The backside of the desert, under Horeb: a dark granite mountain filling the right of the
// picture, a stony slope, and on a shelf of rock a thorn bush that burns and is not consumed. Moses
// comes up with Jethro's flock in the afternoon, turns aside, answers, puts off his shoes and kneels
// with his face hidden. The light goes down to evening and night while God speaks, and the bush is the
// light of the scene. What God tells him is thrown on the rock behind the bush, like visions: the
// brick fields and the cry of the people, the land of milk and honey, Pharaoh who will not let them
// go, the wonders, the fathers, the elders, and the women going out with silver and gold.
// Its own: one fire. A granite wall stands right behind the bush and shuts out the sky, and the fire is
// the only lamp. Everything God tells Moses is thrown up on that rock in firelight, larger than life.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const WORLD_W = 1000;
  const HORIZON = 156;
  const BUSH = 720, SHELF = 226;
  const feet = (x) => (x < 420 ? 240 : x < 580 ? Math.round(lerp(240, SHELF, (x - 420) / 160)) : SHELF);

  const SKIES = {
    desert: { cols: [0x5a80b8, 0x98b0cc, 0xdcd0b8, 0xecd8b4, 0xf8e8cc], amb: [1.06, 1.0, 0.9] },
    horeb: { cols: [0x3a3a6c, 0x6a5a84, 0xb0808a, 0xd89c88, 0xeebc94], amb: [0.92, 0.8, 0.78] },
    evening: { cols: [0x16183a, 0x2c2a56, 0x56406a, 0x7a5070, 0x9a6474], amb: [0.6, 0.54, 0.62] },
    night: { cols: [0x04061a, 0x0a0e2a, 0x121a40, 0x1a2248, 0x222a50], amb: [0.36, 0.38, 0.56] },
    dawn: { cols: [0x2a3464, 0x5a6a94, 0xb0a0a8, 0xe8c0a4, 0xfce0bc], amb: [0.94, 0.88, 0.86] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n === 1 ? 'desert' : n <= 6 ? 'horeb' : n <= 12 ? 'evening' : n <= 20 ? 'night' : 'dawn');
  const SUN = { desert: [200, 60], horeb: [60, 150], evening: [-40, 200], night: [300, 320], dawn: [40, 150] };
  const CAM = (n) => (n === 1 ? 0 : 440);

  // what the voice tells him, shown in the sky (screen coordinates)
  const VISION = { 7: 'bricks', 8: 'land', 9: 'cry', 10: 'pharaoh', 12: 'worship', 15: 'fathers', 16: 'elders', 17: 'land2', 18: 'court', 19: 'refuse', 20: 'wonders', 21: 'favour', 22: 'silver' };

  const START = { moses: 120 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt;
    const m = { old: true, hold: 'staff', hand: [3, -13], dir: 1, x: 660 };
    if (n === 1) Object.assign(m, { x: lerp(60, 300, clamp(v / 6, 0, 1)), pose: 'walk', frame: s.now * 3 });
    if (n === 2) Object.assign(m, { x: 500, look: 'up' });
    if (n === 3) Object.assign(m, { x: 610 });
    if (n === 4) Object.assign(m, { x: 650, pose: 'raise', hold: null, hand: null, look: 'up' });
    if (n === 5) Object.assign(m, { x: 660, pose: v < 2.5 ? 'stand' : 'kneel', hold: null, hand: [5, -2], look: 'down' });
    if (n >= 6) Object.assign(m, { x: 660, pose: 'kneel', hold: null, hand: [3, -19], look: 'down' });
    if (n === 11) Object.assign(m, { hand: [2, -12], look: 'down' });
    if (n === 13) Object.assign(m, { pose: 'raise', hand: null, look: 'up' });
    if (n === 14 || n === 15) Object.assign(m, { hand: null, look: 'up' });
    if (n >= 21) Object.assign(m, { pose: 'stand', hold: 'staff', hand: [3, -13], look: 'ahead', dir: -1 });
    if (n === 22) Object.assign(m, { x: 600, dir: -1 });
    return { moses: m };
  }

  function drawVision(f, kind, a, t) {
    // on the rock behind the bush, twice life size; (cx, gy) is the middle of the ground they stand on
    const cx = BUSH - 34, gy = 168;
    const wall = f.at(1, { reveal: a, shadow: false });
    const V = D.scaled(wall, cx, gy, 2);
    f.light(cx, gy - 40, 170, a * 0.5, 1);
    const who = (w, x, o) => D.person(V, Math.round(cx + (x - cx) * 0.72), gy, Object.assign({ who: w, figure: 'vision', dir: 1 }, o));
    if (kind === 'bricks') { for (let i = 0; i < 18; i++) V.rect(cx - 20 + (i % 9) * 6, gy - 3 - Math.floor(i / 9) * 3, 5, 2, PAL.terra[2]); who('taskmaster', cx - 60, { pose: 'raise', hold: 'staff' }); who('son', cx - 36, { pose: 'work', dir: -1, frame: t * 3 }); who('son2', cx + 70, { pose: 'work', frame: t * 3 + 1 }); }
    if (kind === 'cry') ['son', 'daughter', 'son2', 'jochebed', 'shem'].forEach((w, i) => who(w, cx - 80 + i * 40, { pose: i % 2 ? 'raise' : 'kneel', look: 'up' }));
    if (kind === 'land' || kind === 'land2') {
      V.ellipse(cx - 40, gy + 2, 60, 12, PAL.green[3]); V.ellipse(cx + 46, gy + 2, 56, 9, PAL.green[2]); V.rect(cx - 100, gy + 3, 206, 12, null);
      for (let i = 0; i < 4; i++) D.creature(V, kind === 'land' ? (i % 2 ? 'ox' : 'sheep') : 'sheep', cx - 72 + i * 38, gy - 4 + (i % 2) * 4, { dir: i % 2 ? 1 : -1, pose: 'graze' });
      if (kind === 'land2') { for (let i = 0; i < 12; i++) V.put(cx - 40 + Math.round(Math.sin(t * 2 + i) * 30), gy - 30 + Math.round(Math.cos(t * 3 + i * 2) * 8), PAL.honey[2]); who('daughter', cx + 128, { hold: 'jar', hand: [3, -15], smile: true }); }
    }
    if (kind === 'pharaoh' || kind === 'refuse' || kind === 'court') {
      V.rect(cx + 50, gy - 20, 10, 20, PAL.honey[2]);
      who('newking', cx + 54, { dir: -1, pose: kind === 'pharaoh' ? 'sit' : 'stand', hand: kind === 'refuse' ? [8, -18] : null });
      if (kind === 'pharaoh') who('moses', cx - 30, { old: true, hold: 'staff', hand: [3, -13] });
      if (kind === 'court') ['moses', 'enos', 'jared', 'enoch'].forEach((w, i) => who(w, cx - 10 - i * 22, { old: true, hold: i === 0 ? 'staff' : null, hand: i === 0 ? [3, -13] : null }));
    }
    if (kind === 'worship') { V.poly([[cx - 40, gy], [cx, gy - 44], [cx + 40, gy]], 0x7a6a7a); for (let i = 0; i < 6; i++) who(['son', 'daughter', 'son2', 'daughter2', 'shem', 'ham'][i], cx - 120 + i * 18 + (i > 2 ? 140 : 0), { pose: 'kneel', look: 'up', dir: i > 2 ? -1 : 1 }); }
    if (kind === 'fathers') ['abram', 'isaac', 'jacob'].forEach((w, i) => who(w, cx - 40 + i * 40, { old: true, hold: 'staff', hand: [3, -13], dir: -1 }));
    if (kind === 'elders') ['enos', 'jared', 'enoch', 'methuselah', 'noah'].forEach((w, i) => who(w, cx - 80 + i * 40, { old: true, look: i === 2 ? 'up' : 'ahead', dir: i < 2 ? 1 : -1 }));
    if (kind === 'wonders') { V.poly([[cx + 20, gy], [cx + 56, gy - 34], [cx + 92, gy]], 0xd8c8a0); for (let i = 0; i < 4; i++) { const x0 = cx - 80 + i * 36 + Math.round(Math.sin(t * 9 + i) * 3); V.line(x0, gy - 48, x0 + 6, gy - 40, PAL.honey[1]); V.line(x0 + 6, gy - 40, x0 - 2, gy - 22, PAL.honey[1]); } for (let i = 0; i < 30; i++) V.put(cx - 90 + Math.round(h2(i, 5) * 180), gy - 50 + Math.round(((t * 40 + h2(i, 6) * 50) % 50)), PAL.cream); }
    if (kind === 'favour') { who('egyptian', cx + 30, { dir: -1, hold: 'jar', hand: [7, -12] }); who('daughter', cx, { hand: [7, -12], smile: true }); who('daughter2', cx - 60, { smile: true }); who('hamwife', cx + 70, { dir: -1 }); }
    if (kind === 'silver') ['daughter', 'son2', 'daughter2', 'son'].forEach((w, i) => { who(w, cx - 70 + i * 46, { smile: true, dir: i % 2 ? -1 : 1 }); for (let j = 0; j < 3; j++) if (Math.sin(t * 4 + i * 2 + j) > 0.3) V.put(Math.round(cx + (-70 + i * 46) * 0.72) + j - 1, gy - 16 - j * 3, j % 2 ? PAL.cream : PAL.honey[1]); });
  }

  D.scene({
    id: 'bush',
    textArea: 'top',
    verses: {
      '3:1': 'Afternoon on the backside of the desert. Moses, old now, leads Jethro’s flock toward Horeb, the dark mountain of God.',
      '3:2': 'On a shelf of rock a thorn bush is burning, and the bush is not consumed.',
      '3:3': 'He turns aside and climbs up to see the great sight.',
      '3:4': 'A voice from the midst of the fire: Moses, Moses. He lifts his hands: here am I.',
      '3:5': 'Draw not nigh: he puts off his shoes from his feet on the holy ground.',
      '3:6': 'I am the God of thy father. Moses kneels and hides his face.',
      '3:7': 'Evening. Over the fire, a vision of the brick fields: I have seen the affliction of my people.',
      '3:8': 'A land good and large, green hills and herds, flowing with milk and honey.',
      '3:9': 'The cry of the children of Israel is come up to me.',
      '3:10': 'Come now, and I will send thee unto Pharaoh.',
      '3:11': 'Moses, kneeling, his hand on his breast: who am I?',
      '3:12': 'I will be with thee: the people shall serve God upon this mountain.',
      '3:13': 'He lifts his hands: what is thy name? what shall I say unto them?',
      '3:14': 'Night. The fire blazes up white: I AM THAT I AM.',
      '3:15': 'The God of Abraham, of Isaac and of Jacob: this is my name for ever.',
      '3:16': 'Go, and gather the elders of Israel together.',
      '3:17': 'I will bring you up unto a land flowing with milk and honey; bees go among the flowers.',
      '3:18': 'Thou and the elders shall come unto the king of Egypt.',
      '3:19': 'And the king of Egypt will not let you go.',
      '3:20': 'I will stretch out my hand and smite Egypt with all my wonders.',
      '3:21': 'Dawn. The Egyptians shall give, and ye shall not go out empty.',
      '3:22': 'Sons and daughters shining with silver and gold. Moses takes up his staff and turns toward Egypt.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 130);
      D.paintLand(ground, {
        top: 140, line: (x) => lerp(170 + Math.sin(x / 37) * 4, 190, clamp((x - 380) / 160, 0, 1)), seed: 501, cols: [0xdcc0a4, 0xc4a48c, 0xa48474, 0x84665f, 0x665052],
        marks: [['stone', 5, [0xd0c0bc, 0x948488, 0x5c5058], (x) => x > 360], ['stone', 1.6, [0xf0d8c0, 0xb89c8c, 0x7c6460]], ['grass', 1.2, [0xb8b07c, 0x8c8658, 0x5c5840], (x) => x < 560]],
        over: (x, y) => D.trail(x, y, feet(x) + 3, 6, [0xe4ccb4, 0xccb09c], 504),
      });
      // Horeb seen from the desert (3:1): one dark mountain, alone
      const GRANITE = [0xb08c94, 0x806478, 0x58465e, 0x382e46];
      const mount = k.layer(420, 170); D.paintRange(mount, { ridge: (x) => 168 - 150 * Math.max(0, 1 - Math.abs(x - 230) / 220) ** 0.8 + D.ridge(502, 20, 34, 22, 0.9)(x) * 0.6, cols: GRANITE, grain: 13, seed: 502 });
      // and the foot of it from below: a wall of rock, split by long cracks
      const wall = k.layer(520, 232);
      const lip = (x) => 40 - 36 * D.smooth(clamp((x - 30) / 130, 0, 1)) + 180 * (1 - D.smooth(clamp(x / 70, 0, 1))) + D.ridge(505, 10, 14, 16, 1)(x) * 0.5;
      for (let x = 0; x < wall.w; x++) for (let y = Math.max(0, Math.round(lip(x))); y < wall.h; y++) {
        const pillar = x / 46 + vnoise(x / 60, 1, 506) * 1.2 + vnoise(x / 80, y / 60, 516) * 0.22, c = D.mod(pillar, 1), slab = Math.floor(pillar);
        const ledge = D.mod(y + h2(slab, 3) * 130 + vnoise(x / 9, 1, 507) * 5, 112);
        let tone = 0.7 + h2(slab, 1) * 0.9 + c * 0.9 + (vnoise(x / 7, y / 12, 508) - 0.5) * 1.1 + (c < 0.05 ? 1.4 : c < 0.13 ? -0.8 : 0) + (ledge < 2 ? -0.9 : ledge < 5 ? 1 : 0) + Math.max(0, 70 - y) / 80;
        wall.put(x, y, GRANITE[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, 3)]);
      }
      for (let i = 0; i < 46; i++) { const x = 40 + h2(i, 513) * 470, r = 3 + h2(i, 514) * 8; wall.ellipse(x, 230 - h2(i, 515) * 5, r * 1.5, r, (xx, y) => GRANITE[y < 230 - r * 0.4 ? (xx < x ? 0 : 1) : 2]); } // fallen blocks
      const bush = D.paintPlant(k, 'thorn', 510, 1.9);
      return { ground, mount, wall, bush, stars: D.makeStars(300, 900, 150), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), v = s.vt, sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', CAM(n), 5));
      f.haze = 0.1;
      const [sx, sy] = s.track('sun', SUN[sky], 4);
      f.wash = 0.75;
      if (night < 0.45) D.shine(f, sx, sy); else D.overcast(f);
      D.drawStars(f, t, A.stars, night);

      f.layer(A.mount, 0.4, { x: 120, y: 14 });
      f.layer(A.wall, 1, { x: 500, y: -20 });
      f.layer(A.ground, 1, { y: 140 });
      // what the voice tells him, thrown on the rock by the fire
      for (const key of Object.keys(VISION)) {
        const a = s.track(`v${key}`, n === Number(key) ? 1 : 0, 1.2);
        if (a > 0.01) drawVision(f, VISION[key], a * 0.88, t);
      }
      D.place(f, A.bush, BUSH, SHELF + 2);
      const P = f.at(1);

      // Jethro's flock, left grazing at the foot of the slope
      for (let i = 0; i < 9; i++) { const walk = n === 1; const x = Math.round((walk ? lerp(20, 250, clamp(v / 6, 0, 1)) - 20 : 300) - i * 21 + (i % 3) * 7); D.creature(P, 'sheep', x, feet(x) + 2 + (i % 3) * 7, { dir: walk ? 1 : i % 2 ? 1 : -1, pose: walk ? undefined : 'graze', frame: t * 5 + i }); }
      // his shoes, put off (3:5 on)
      if (n >= 6 || n === 5 && v > 2.5) for (const dx of [-14, -10]) P.rect(652 + dx * 1.5, SHELF + 5, 5, 2, PAL.wood[2]);

      D.drawCast(f, s, A.mem, castFor(s), START, { feet: (x) => feet(x) + 4, walk: () => (n === 3 ? { pace: 50, max: 5 } : {}) });

      // the fire in the bush, that does not consume it
      const fire = s.track('fire', n >= 2 ? 1 : 0, 2), blaze = s.track('blaze', n === 14 ? 1 : 0, 1.5);
      if (fire > 0.01) {
        const F = f.at(1, { reveal: fire }).as('fire');
        D.fire(F, t, BUSH, SHELF - 2, 26, 50 + blaze * 40, 0.95); D.fire(F, t + 9, BUSH - 10, SHELF - 14, 12, 44 + blaze * 30, 0.9); D.fire(F, t + 5, BUSH + 13, SHELF - 10, 11, 40 + blaze * 34, 0.9);
        // its twigs stay whole and dark inside the flame
        f.layer(A.bush, 1, { x: BUSH - A.bush.w / 2, y: SHELF + 2 - A.bush.h + 1, reveal: 0.5 * fire, seed: 3 });
        for (let i = 0; i < 24; i++) {
          const k = (t * (0.9 + h2(i, 1) * 0.6) + h2(i, 2)) % 1, x = BUSH - 14 + h2(i, 3) * 28 + Math.sin(t * 5 + i) * 2, y = SHELF - 4 - h2(i, 4) * 18 - k * (14 + blaze * 16);
          F.put(Math.round(x), Math.round(y), k < 0.3 ? PAL.cream : k < 0.6 ? PAL.honey[1] : k < 0.85 ? PAL.honey[3] : 0xc8482a);
        }
        f.light(BUSH, SHELF - 22, 190 + blaze * 90, fire * (0.9 + blaze * 0.6) + Math.sin(t * 7) * 0.05, 1);
      }
      A.fire = fire; A.blaze = blaze; A.n = n;
    },

    post(f, s, A) {
      const t = s.now;
      // sparks rising from the bush
      if (A.fire > 0.01) for (let i = 0; i < 24 + A.blaze * 30; i++) { const k = (t * 0.4 + h2(i, 7)) % 1; f.add(f.sx(BUSH + (h2(i, 8) - 0.5) * 30 + Math.sin(t * 2 + i) * 4, 1), SHELF - 20 - k * (60 + A.blaze * 60), 0.5 * A.fire * (1 - k), 0.36 * A.fire * (1 - k), 0.14 * A.fire * (1 - k)); }
    },
  });
})(globalThis.Diorama);
