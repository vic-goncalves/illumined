// Exodus 20. Night at the foot of the mount, seen from among the people: the mountain a black mass on
// the right, smoking, with fire on the top; the plain in the foreground. In the dark sky over it hang
// two tablets of light, and as each commandment is spoken another line is cut into them in gold, five
// and five. Beside the tablets, faintly, what each word means: the idol that falls, the seventh day's
// rest, the old father and mother honoured, the sword laid down, the neighbour's house and ox and ass.
// Then the people draw back afar off and ask Moses to speak for God; he goes alone into the thick
// darkness. Last, the altar of earth, and of unhewn stone, with no steps up to it.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const WORLD_W = 760;
  const HORIZON = 184;
  const FEET = 240;
  const PEAK = 430, DARK = 440;

  const SKIES = {
    word: { cols: [0x0e0608, 0x1c0a10, 0x2c1016, 0x3c161a, 0x4a1c1c], amb: [0.6, 0.48, 0.46] },
    thunder: { cols: [0x08060c, 0x120e16, 0x1e1820, 0x2a2026, 0x34262a], amb: [0.5, 0.46, 0.5] },
    dawn: { cols: [0x1e1c36, 0x3e3250, 0x7a5262, 0xb0705e, 0xd8986a], amb: [0.8, 0.66, 0.64] },
  };
  const n_ = (c) => Number(c.split(':')[1]);
  const skyName = (n) => (n <= 17 ? 'word' : n <= 21 ? 'thunder' : 'dawn');
  // which line of the tablets each verse cuts (the ten words)
  const LINE = { 3: 1, 4: 2, 5: 2, 6: 2, 7: 3, 8: 4, 9: 4, 10: 4, 11: 4, 12: 5, 13: 6, 14: 7, 15: 8, 16: 9, 17: 10 };
  const linesBy = (n) => (n < 3 ? 0 : n > 17 ? 10 : LINE[n]);

  const START = { moses: 330, aaron: 300 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    const m = { x: 380, dir: 1, old: true, hold: 'staff', hand: [3, -13], look: 'up' };
    if (n <= 17) Object.assign(m, { x: 360, pose: n === 2 ? 'kneel' : 'stand' });
    if (n === 19) Object.assign(m, { x: 250, dir: -1, look: 'ahead' });
    if (n === 20) Object.assign(m, { x: 250, dir: -1, pose: 'raise', hold: null, hand: null, look: 'ahead' });
    if (n === 21) Object.assign(m, { x: Math.round(lerp(300, DARK, clamp(v / 6, 0, 1))), dir: 1, pose: 'walk', frame: s.now * 3 });
    if (n >= 22) Object.assign(m, { x: 360, dir: -1, look: 'ahead', hand: n === 24 || n === 25 ? [8, -10] : [3, -13] });
    at.moses = m;
    if (n <= 17 || n >= 22) at.aaron = { person: 'aaron', x: n === 26 ? 446 : n >= 22 ? 336 : 334, dir: 1, old: true, look: 'up', pose: n <= 17 ? 'kneel' : 'stand' };
    return at;
  }

  const FOLK = ['son2', 'daughter', 'daughter2', 'shemwife', 'hamwife', 'japhethwife', 'shem', 'ham', 'japheth', 'jochebed', 'amram', 'miriam', 'cainan', 'son'];
  function people(f, t, n, v) {
    const P = f.at(1), far = n >= 18 && n <= 21;
    for (let i = 0; i < 16; i++) {
      const back = (i * 5) % 3;
      let x = 20 + h2(i, 1101) * 280;
      if (far) x = lerp(x, x * 0.55, n === 18 ? clamp(v / 4, 0, 1) : 1);
      const o = { who: FOLK[i % FOLK.length], figure: 'crowd', dir: 1, frame: t * 3 + i, look: 'up' };
      if (n <= 17) o.pose = i % 4 === 0 ? 'stand' : 'kneel';
      if (n === 18) { o.pose = 'walk'; o.dir = -1; }
      if (n === 19) { o.pose = i % 2 ? 'raise' : 'stand'; o.look = 'ahead'; }
      if (n === 20) { o.pose = 'sit'; o.look = 'ahead'; }
      if (n === 21) o.pose = 'stand';
      if (n >= 22) { o.pose = i % 3 === 0 ? 'stand' : 'sit'; o.look = 'ahead'; }
      D.person(P, Math.round(x), FEET - 2 - back * 3, o);
    }
  }

  // what each word means, faint in the sky on a ledge of cloud (screen coordinates)
  function vision(f, n, a, t) {
    const V = f.at(0.04, { sky: true, reveal: a });
    const gy = 128, cx = 100;
    V.ellipse(cx, gy + 2, 90, 3, (x, y) => (y <= gy ? 0xe8d8c0 : 0xc8b49c));
    const who = (w, x, o) => D.person(V, x, gy, Object.assign({ who: w, figure: 'vision', dir: 1 }, o));
    const idol = (x, tilt) => { for (let dy = 0; dy < 16; dy++) V.rect(x - 3 + Math.round(tilt * dy * 0.3), gy - 6 - dy, 6, 1, PAL.honey[2]); V.rect(x - 5, gy - 6, 10, 6, PAL.stone[2]); };
    if (n === 2) { V.poly([[cx - 60, gy], [cx - 36, gy - 26], [cx - 12, gy]], 0xd8c8a0); for (let i = 0; i < 5; i++) who(['son', 'daughter', 'son2', 'miriam', 'shem'][i], cx + i * 14, { pose: 'walk', frame: t * 3 + i }); }
    if (n === 3) { idol(cx, Math.min(1, t % 4 / 2) * 3); who('son', cx - 40, { look: 'up' }); }
    if (n === 4) { idol(cx - 30, 0); for (let a2 = 0; a2 < 6.28; a2 += 0.6) V.put(cx + 30 + Math.round(Math.cos(a2) * 6), gy - 30 + Math.round(Math.sin(a2) * 6), PAL.honey[1]); V.ellipse(cx + 60, gy - 4, 8, 3, PAL.blue[2]); }
    if (n === 5) { idol(cx + 40, 0); who('son2', cx + 20, { pose: 'kneel', dir: 1 }); ['enos', 'son', 'son2'].forEach((w, i) => who(w, cx - 60 + i * 16, { old: i === 0, dir: 1, look: 'down' })); }
    if (n === 6) for (let i = 0; i < 9; i++) who(FOLK[i], cx - 80 + i * 20, { smile: true, dir: i % 2 ? 1 : -1 });
    if (n === 7) { who('ham', cx, { hand: [6, -20] }); V.line(cx - 10, gy - 30, cx + 14, gy - 4, 0x8a2a22); }
    if (n === 8 || n === 10) { V.ellipse(cx + 50, gy - 6, 4, 4, PAL.honey[1]); ['son', 'daughter', 'enos', 'miriam'].forEach((w, i) => who(w, cx - 50 + i * 20, { pose: 'sit', smile: true, old: w === 'enos' })); if (n === 10) D.creature(V, 'ox', cx + 70, gy, { pose: 'graze' }); }
    if (n === 9) { who('son', cx - 30, { pose: 'work', hold: 'hammer', frame: t * 4 }); who('daughter', cx + 20, { pose: 'work', frame: t * 4 + 1 }); D.creature(V, 'ox', cx + 60, gy, { frame: t * 4 }); }
    if (n === 11) { V.ellipse(cx - 50, gy - 30, 6, 6, PAL.honey[1]); V.ellipse(cx + 50, gy - 34, 4, 4, PAL.cream); for (let i = 0; i < 12; i++) V.put(cx - 70 + Math.round(h2(i, 3) * 140), gy - 50 + Math.round(h2(i, 4) * 20), PAL.cream); V.ellipse(cx, gy, 40, 3, PAL.blue[2]); }
    if (n === 12) { who('enos', cx - 20, { old: true, dir: 1 }); who('noahwife', cx - 4, { old: true, dir: 1 }); who('son2', cx + 30, { dir: -1, hand: [7, -14], smile: true }); }
    if (n === 13) { V.line(cx - 20, gy - 2, cx + 20, gy - 2, PAL.stone[1]); V.rect(cx - 24, gy - 4, 4, 4, PAL.honey[3]); who('ham', cx + 40, { dir: -1, look: 'down', hand: [6, -4] }); }
    if (n === 14) { who('son', cx - 10, { hand: [7, -12], smile: true }); who('daughter', cx + 6, { dir: -1, hand: [7, -12], smile: true }); V.ellipse(cx - 2, gy - 34, 3, 3, PAL.honey[1]); }
    if (n === 15) { V.ellipse(cx + 30, gy - 3, 4, 3, PAL.terra[2]); who('japheth', cx - 20, { dir: -1, look: 'ahead' }); }
    if (n === 16) { who('enoch', cx, { old: true, dir: -1, pose: 'sit' }); who('son', cx - 30, { hand: [7, -16] }); who('son2', cx - 54, { look: 'down' }); }
    if (n === 23) { for (const [x, c] of [[cx - 20, 0xd8dce4], [cx + 20, PAL.honey[2]]]) { for (let dy = 0; dy < 16; dy++) V.rect(x - 3, gy - 6 - dy, 6, 1, c); V.rect(x - 5, gy - 6, 10, 6, PAL.stone[2]); } V.line(cx - 34, gy - 30, cx + 34, gy, 0x8a2a22); V.line(cx - 34, gy, cx + 34, gy - 30, 0x8a2a22); }
    if (n === 17) { V.rect(cx + 20, gy - 18, 30, 18, PAL.terra[1]); V.rect(cx + 30, gy - 10, 6, 10, PAL.ink); D.creature(V, 'ox', cx - 10, gy); D.creature(V, 'donkey', cx - 50, gy); }
  }

  D.scene({
    id: 'commandments',
    textArea: 'top',
    verses: {
      '20:1': 'Night at the foot of the smoking mount. Two tablets of light hang in the dark: God speaks all these words.',
      '20:2': 'I am the LORD thy God, which brought thee out of Egypt: the people go out from the land of bondage.',
      '20:3': 'The first word: no other gods before me. An idol totters and falls.',
      '20:4': 'No graven image of anything in heaven, or earth, or the water under the earth.',
      '20:5': 'Thou shalt not bow down to them; I visit the iniquity to the third and fourth generation.',
      '20:6': 'Shewing mercy unto thousands of them that love me.',
      '20:7': 'The third word: thou shalt not take the name of the LORD in vain.',
      '20:8': 'The fourth: remember the sabbath day, to keep it holy.',
      '20:9': 'Six days shalt thou labour.',
      '20:10': 'The seventh day rest: thou, thy son, thy daughter, and thy cattle.',
      '20:11': 'For in six days the LORD made heaven and earth and sea, and rested the seventh.',
      '20:12': 'The fifth: honour thy father and thy mother.',
      '20:13': 'The sixth: thou shalt not kill. A sword laid down.',
      '20:14': 'The seventh: thou shalt not commit adultery.',
      '20:15': 'The eighth: thou shalt not steal.',
      '20:16': 'The ninth: thou shalt not bear false witness against thy neighbour.',
      '20:17': 'The tenth: thou shalt not covet thy neighbour’s house, nor his ox, nor his ass.',
      '20:18': 'The people see the thunderings and the lightnings and the mountain smoking, and draw back afar off.',
      '20:19': 'Speak thou with us, and we will hear: but let not God speak with us, lest we die.',
      '20:20': 'Moses lifts his hands: fear not.',
      '20:21': 'The people stand afar off, and Moses goes on alone into the thick darkness where God is.',
      '20:22': 'Dawn. Ye have seen that I have talked with you from heaven.',
      '20:23': 'Ye shall not make gods of silver, nor gods of gold.',
      '20:24': 'An altar of earth thou shalt make unto me, for thy sheep and thine oxen.',
      '20:25': 'Or of stone, but not hewn: lift up no tool upon it.',
      '20:26': 'Neither shalt thou go up by steps unto mine altar.',
    },

    setup(k) {
      const ground = k.layer(WORLD_W, 270 - HORIZON + 4);
      D.paintTerrain(ground, 'dry', HORIZON - 4, HORIZON, {
        seed: 1101,
        color(x, wy, d, n) { if (d < 1) return 0x6a4a40; return h2(x, wy) < 0.04 ? PAL.stone[3] : h2(x + 7, wy) < 0.03 ? PAL.sand[2] : n > 0.5 ? 0x9a7058 : 0x8a604a; },
      });
      // the mount, a black mass on the right
      const mount = k.layer(640, FEET + 4);
      for (let x = 0; x < 640; x++) { const wx = 120 + x, top = Math.round(26 + Math.pow(Math.abs(wx - PEAK) / 300, 1.3) * 200 + vnoise(wx * 0.05, 0, 1102) * 10); for (let y = Math.max(0, top); y < FEET + 4; y++) mount.put(x, y, y < top + 2 ? 0x4a2e2c : vnoise(wx * 0.08, y * 0.03, 1103) > 0.6 ? 0x241618 : 0x1c1214); }
      return { ground, mount, mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), v = s.vt, sky = skyName(n);
      D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(0);
      f.haze = 0.06;
      f.layer(A.ground, 1, { y: HORIZON - 4 });
      f.layer(A.mount, 0.9, { x: 120, y: 0 });
      const P = f.at(1);

      // fire on the top and the thick darkness (20:21)
      const F = f.at(1).as('fire');
      for (let i = 0; i < 40; i++) { const k = (t * (1 + h2(i, 3)) + h2(i, 4)) % 1; F.put(Math.round(PEAK - 20 + h2(i, 5) * 40), Math.round(30 - k * 24), k < 0.3 ? PAL.cream : k < 0.6 ? PAL.honey[1] : 0xc8482a); }
      f.light(PEAK, 20, 120, 0.8, 1);

      // the two tablets of light, filling line by line
      const T = f.at(0.04, { sky: true }).as('tablets');
      const lines = s.track('lines', linesBy(n), 1.2), glow = s.track('tabs', n <= 21 ? 1 : 0.5, 2);
      for (const [tx, first] of [[214, 0], [258, 5]]) {
        const stone = glow > 0.7 ? 0x8a7a64 : 0x5a4e40;
        T.ellipse(tx + 19, 34, 19, 8, stone); T.rect(tx, 34, 39, 48, stone);
        for (let l = 0; l < 5; l++) { const on = clamp(lines - (first + l), 0, 1); if (on > 0.05) for (let x = tx + 6; x < tx + 6 + Math.round(26 * on); x++) { T.put(x, 38 + l * 9, (x + l) % 3 ? PAL.honey[0] : PAL.cream); T.put(x, 39 + l * 9, PAL.honey[3]); } }
      }

      // the vision of each word
      for (const k of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 23]) { const a = s.track(`v${k}`, n === k ? 1 : 0, 1); if (a > 0.01) vision(f, k, a * 0.55, t); }

      // the altar of earth, then of unhewn stone (20:24-26)
      if (n >= 24) {
        const A2 = f.at(1).as('altar'), ax = 410;
        if (n === 24) { A2.ellipse(ax, FEET, 18, 10, (x, y) => (y < FEET - 6 ? 0x9a7058 : 0x7a5442)); D.creature(P, 'sheep', ax - 34, FEET + 6, { dir: 1 }); D.creature(P, 'ox', ax + 38, FEET + 8, { dir: -1 }); }
        else for (let i = 0; i < 14; i++) A2.ellipse(ax - 12 + (i % 5) * 6, FEET - 2 - Math.floor(i / 5) * 5, 4, 3, i % 2 ? PAL.stone[1] : PAL.stone[2]);
        if (n === 25) { A2.line(ax + 26, FEET - 14, ax + 34, FEET - 4, PAL.stone[3]); A2.line(ax + 24, FEET - 4, ax + 36, FEET - 14, 0x8a2a22); }
        if (n === 26) for (let i = 0; i < 26; i++) A2.rect(ax + 14 + i, FEET - 12 + Math.round(i * 0.55), 1, 14 - Math.round(i * 0.55), i % 4 ? 0x9a7058 : 0x7a5442);
        f.light(ax, FEET - 10, 50, 0.5, 1);
      }

      people(f, t, n, v);
      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET, walk: () => ({}) });
      if (n <= 17) f.light(240, FEET - 20, 140, 0.35, 1);
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // glow of the tablets
      for (let y = 20; y < 92; y += 2) for (let x = 200; x < 310; x += 2) { const d = Math.hypot((x - 255) / 60, (y - 56) / 40); if (d < 1) { const g = (1 - d) * 0.14; f.add(x, y, g, g * 0.8, g * 0.5); } }
      // smoke off the mount
      for (let i = 0; i < 30; i++) { const k = (t * 0.15 + h2(i, 9)) % 1; f.blend(f.sx(PEAK - 40 + h2(i, 10) * 80, 1) + Math.sin(t + i) * 6, 26 - k * 40, 0x1a1214, 0.5 * (1 - k)); }
      // lightning when the people draw back (20:18-21)
      if (n >= 18 && n <= 21) { const seed = Math.floor(t * 1.5); if ((t * 1.5) % 1 < 0.15) { let x = 300 + h2(seed, 8) * 160, y = 0; while (y < 120) { const nx = x + (h2(seed, y) - 0.5) * 20, ny = y + 8; for (let k = 0; k < 8; k++) f.add(Math.round(lerp(x, nx, k / 8)), Math.round(lerp(y, ny, k / 8)), 0.9, 0.9, 1); x = nx; y = ny; } } }
    },
  });
})(globalThis.Diorama);
