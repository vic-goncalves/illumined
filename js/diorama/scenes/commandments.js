// Exodus 20. Night under the smoking mount. Two tablets of stone stand in the dark as tall as gates, and
// as each commandment is spoken a line of it burns into them, five and five. In the gap between them, by
// firelight, each word is acted out: the idol that falls, the seventh day's rest, the old father and
// mother honoured, the sword laid down, the neighbour's house and ox and ass. Israel kneels along the
// bottom of the frame with their backs to us. Then they draw back afar off, and the whole mountain comes
// into view; Moses goes alone into the thick darkness. Last, at dawn, the altar of earth, and of unhewn
// stone, with no steps up to it.
// Its own: a stage. It is framed like a theatre seen from among the crowd, dark heads and shoulders in
// front, two stone leaves either side, and one lit space between.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, lerp } = D;
  const WORLD_W = 1040;
  const HORIZON = 190;
  const FEET = 238;
  const PLAIN = 540, DARK = 900, ALTAR = 900, STAGE = 226;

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

  const START = { moses: 720, aaron: 690 };
  function castFor(s) {
    const n = n_(s.cur), v = s.vt, at = {};
    if (n <= 17) return at;
    const m = { x: 760, dir: 1, old: true, hold: 'staff', hand: [3, -13], look: 'up' };
    if (n === 19) Object.assign(m, { dir: -1, look: 'ahead' });
    if (n === 20) Object.assign(m, { dir: -1, pose: 'raise', hold: null, hand: null, look: 'ahead' });
    if (n === 21) Object.assign(m, { x: Math.round(lerp(770, DARK, clamp(v / 6, 0, 1))), pose: 'walk', frame: s.now * 3 });
    if (n >= 22) Object.assign(m, { x: 800, dir: n >= 24 ? 1 : -1, look: 'ahead', hand: n === 24 || n === 25 ? [8, -10] : [3, -13] });
    at.moses = m;
    if (n >= 22) at.aaron = { person: 'aaron', x: n === 26 ? 846 : 776, dir: 1, old: true, look: 'ahead' };
    return at;
  }
  const FOLK = ['son2', 'daughter', 'daughter2', 'shemwife', 'hamwife', 'japhethwife', 'shem', 'ham', 'japheth', 'jochebed', 'amram', 'miriam', 'cainan', 'son'];
  function people(f, t, n, v) {
    const P = f.at(1), crowd = [];
    for (let i = 0; i < 22; i++) {
      const back = n === 18 ? clamp(v / 4, 0, 1) : n < 22 ? 1 : 0.35, x = PLAIN + 20 + h2(i, 1101) * 230 - back * 56 * (1 - h2(i, 1102) * 0.4), y = 206 + Math.round(h2(i, 1103) * 48);
      const o = { who: FOLK[i % FOLK.length], figure: 'crowd', dir: 1, frame: t * 3 + i, look: 'up' };
      if (n === 18) { o.pose = 'walk'; o.dir = -1; }
      if (n === 19) { o.pose = i % 2 ? 'raise' : 'stand'; o.look = 'ahead'; }
      if (n === 20) { o.pose = i % 4 ? 'sit' : 'kneel'; o.look = 'ahead'; }
      if (n >= 22) { o.pose = i % 3 === 0 ? 'stand' : 'sit'; o.look = 'ahead'; }
      crowd.push([Math.round(x), y, o]);
    }
    crowd.sort((a, b) => a[1] - b[1]).forEach(([x, y, o]) => D.person(P, x, y, o));
  }
  // Israel near to us, along the bottom of the frame: heads and shoulders, with Moses among them.
  function nearCrowd(f, t, a) {
    const P = f.at(1, { reveal: a, shadow: false });
    for (let i = 0; i < 14; i++) { const x = 8 + i * 36 + Math.round(h2(i, 1110) * 14), y = 290 + Math.round(h2(i, 1111) * 12) + (Math.abs(x - 240) < 130 ? 6 : 0); D.person(D.scaled(P, x, y, 2), x, y, { who: i === 4 ? 'moses' : i === 9 ? 'aaron' : FOLK[i], old: i === 4 || i === 9, figure: i === 4 ? 'moses' : 'crowd', dir: x < 240 ? 1 : -1, look: 'up', wind: Math.sin(t * 0.8 + i) * 0.5 }); }
  }

  // letters in the old Hebrew hand, four wide and five high
  const LETTERS = [0x9f9f9, 0x4ae44, 0xe8e8f, 0x69996, 0x5af24, 0x96669, 0xf1248, 0x7c471, 0x2f2fa, 0x9b7d9];
  function paintTablet(k, seed) {
    const W = 106, H = 166, L = k.layer(W, H), S = [0xc8b4a0, 0x9c8880, 0x746468, 0x50464f, 0x342e3a];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const dx = Math.abs(x - (W - 1) / 2) / (W / 2), arch = 34 * (1 - Math.sqrt(Math.max(0, 1 - dx * dx)));
      if (y < arch + vnoise(x / 4, 1, seed) * 2 || (dx > 0.97 && vnoise(y / 5, x, seed + 1) > 0.5)) continue;
      const rim = dx > 0.9 || y < arch + 5, side = seed % 2 ? x / W : 1 - x / W; // lit from the gap between them
      L.put(x, y, S[clamp(Math.floor(0.5 + (1 - side) * 1.7 + (rim ? -0.6 : 0.5) + (vnoise(x / 9, y / 7, seed + 2) - 0.5) * 1.6 + (vnoise(x / 2, y / 2, seed + 3) > 0.8 ? 0.7 : 0) + bayer(x, y) * 0.8), 0, 4)]);
    }
    return L;
  }
  // What each word means, acted twice life size on the ledge between the tablets.
  const vision = (f, n, a, t) => visionAt(f, n, a, t, 240);
  function visionAt(f, n, a, t, cx) {
    const gy = STAGE, V = D.scaled(f.at(1, { reveal: a }), cx, gy, 2);
    const who = (w, x, o) => D.person(V, cx + x, gy + ((o && o.back) || 0), Object.assign({ who: w, figure: 'vision', dir: 1 }, o));
    const idol = (x, lean, c) => { // a calf-headed god on its block
      V.rect(cx + x - 7, gy - 6, 14, 6, (px, py) => (py === gy - 6 ? PAL.stone[1] : PAL.stone[3]));
      for (let j = 0; j < 22; j++) { const half = j < 9 ? 3 : j < 15 ? 4 : 2.5, sx = cx + x + lean * j * 0.35, sy = gy - 7 - j * (1 - Math.abs(lean) * 0.16); for (let d = -half; d <= half; d++) V.put(sx + d, sy, d < 0 ? c[0] : d > half - 1.5 ? c[2] : c[1]); if (j > 19) { V.put(sx - 4, sy - 1, c[0]); V.put(sx + 4, sy - 1, c[2]); } }
    };
    const GOLD = [0xfce49c, 0xd8a44c, 0x8c6030], SILVER = [0xf4f8fc, 0xb4bccc, 0x707890];
    const orb = (x, y, r, c) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.hypot(dx, dy) <= r) V.glow(cx + x + dx, gy + y + dy, c, 1); };
    const SUN = [1, 0.86, 0.5];
    if (n === 2) { for (let y = 0; y < 34; y++) for (let x = -Math.round(y * 0.9); x <= y * 0.9; x++) V.put(cx - 26 + x, gy - 34 + y, x < 0 ? 0xe0bc84 : 0x9c7454); for (let i = 0; i < 4; i++) who(['son', 'daughter', 'son2', 'miriam'][i], 4 + i * 12, { pose: 'walk', frame: t * 3 + i, back: i % 2 }); }
    if (n === 3) { idol(10, Math.sin(clamp((t % 5) / 2.5, 0, 1) * 1.57) * 2.4, GOLD); who('son', -26, { look: 'up' }); }
    if (n === 4) { idol(0, 0, GOLD); orb(-34, -34, 5, SUN); for (let d = -6; d <= 6; d++) V.put(cx + 26 + d, gy - 34 - Math.abs(Math.sin(d / 2.4)) * (2.5 + Math.sin(t * 6) * 1.5), PAL.cream); V.ellipse(cx + 32, gy - 2, 16, 3, PAL.blue[2]); V.ellipse(cx + 32, gy - 3, 6, 2, PAL.blue[0]); who('enoch', -30, { pose: 'work', hold: 'hammer', frame: t * 3 }); }
    if (n === 5) { idol(34, 0, GOLD); who('son2', 12, { pose: 'kneel', look: 'down' }); ['enos', 'son', 'daughter'].forEach((w, i) => who(w, -44 + i * 15, { old: i === 0, look: 'down' })); }
    if (n === 6) for (let i = 0; i < 9; i++) who(FOLK[i], -46 + i * 11.5, { smile: true, dir: i % 2 ? 1 : -1, back: (i * 5) % 4 });
    if (n === 7) { who('ham', -8, { hand: [6, -20] }); who('daughter2', 22, { dir: -1, look: 'down' }); }
    if (n === 8 || n === 10) { who('enos', -38, { pose: 'sit', old: true, smile: true }); who('miriam', -24, { pose: 'sit', dir: -1, smile: true }); who('son', -8, { pose: 'sit', smile: true }); if (n === 10) { who('daughter', 4, { pose: 'sit', dir: -1 }); D.creature(V, 'ox', cx + 34, gy, { pose: 'graze' }); } else { V.rect(cx + 14, gy - 9, 18, 2, 0xc89868); V.rect(cx + 16, gy - 7, 2, 7, 0x7c5438); V.rect(cx + 28, gy - 7, 2, 7, 0x7c5438); for (const x of [18, 26]) V.glow(cx + x, gy - 12, SUN, 1), V.rect(cx + x, gy - 11, 1, 2, PAL.cream); } }
    if (n === 9) { who('son', -32, { pose: 'work', hold: 'hammer', frame: t * 4 }); V.rect(cx - 24, gy - 4, 8, 4, PAL.stone[2]); who('daughter', 0, { pose: 'work', frame: t * 4 + 1 }); D.creature(V, 'ox', cx + 32, gy, { frame: t * 4 }); }
    if (n === 11) { orb(-30, -36, 6, SUN); orb(30, -38, 4, [0.86, 0.92, 1]); for (let i = 0; i < 16; i++) V.glow(cx - 14 + Math.round(h2(i, 3) * 60), gy - 52 + Math.round(h2(i, 4) * 26), [1, 0.96, 0.86], 0.8); for (let x = -50; x <= 50; x++) { const h = 10 + Math.sin(x / 11) * 5 + Math.sin(x / 5) * 2; for (let y = 0; y < h; y++) V.put(cx + x, gy - y, x > 8 ? (y > h - 2 ? 0x8cc8d8 : 0x2c6484) : y > h - 2 ? 0xa8c070 : 0x587848); } }
    if (n === 12) { V.rect(cx - 36, gy - 8, 26, 2, 0x9c7048); who('enos', -32, { old: true, pose: 'sit' }); who('noahwife', -16, { old: true, pose: 'sit' }); who('son2', 16, { pose: 'kneel', dir: -1, hand: [7, -14], smile: true }); who('daughter', 32, { dir: -1, hold: 'jar', hand: [3, -15] }); }
    if (n === 13) { for (let i = 0; i < 24; i++) V.put(cx - 16 + i, gy - 1, i < 5 ? 0x8c6030 : i === 5 ? 0xfce49c : 0xdce4ec); V.rect(cx - 11, gy - 3, 1, 5, 0xd8a44c); who('ham', 22, { dir: -1, look: 'down', hand: [6, -4] }); who('japheth', -34, {}); }
    if (n === 14) { who('son', -9, { hand: [8, -12], smile: true }); who('daughter', 9, { dir: -1, hand: [8, -12], smile: true }); V.rect(cx - 30, gy - 40, 60, 2, 0xc8a070); for (const x of [-30, 29]) V.rect(cx + x, gy - 40, 2, 40, 0x8c6848); for (let x = -28; x < 29; x++) for (let y = 0; y < 5 + Math.abs(x) * 0.14; y++) V.put(cx + x, gy - 38 + y, D.mod(x, 6) < 3 ? 0xf4ecdc : 0xc86c54); }
    if (n === 15) { V.rect(cx + 14, gy - 10, 22, 10, (x, y) => (y < gy - 7 ? 0xc89868 : 0x8c5c40)); V.ellipse(cx + 25, gy - 12, 8, 3, 0xfce49c); who('japheth', -8, { dir: -1, look: 'ahead', hand: [2, -8] }); who('enoch', 46, { old: true, dir: -1, pose: 'sit' }); }
    if (n === 16) { who('enoch', 34, { old: true, dir: -1, pose: 'sit' }); who('son', 8, { hand: [8, -16] }); who('son2', -26, { look: 'down' }); }
    if (n === 17) { D.paintHouse(V, cx + 8, gy, { w: 34, h: 34, cols: [0xf0d0a4, 0xd0a47c, 0xa87c60, 0x6c4c44], side: 8, door: 6, doorH: 22, windows: [[25, 10]], lit: true, seed: 1120 }); D.creature(V, 'ox', cx - 12, gy + 1); D.creature(V, 'donkey', cx - 38, gy); }
    if (n === 23) { idol(-20, 0, SILVER); idol(20, 0, GOLD); for (let i = 0; i <= 34; i++) for (const d of [0, 1]) { V.put(cx - 34 + i * 2 + d, gy - 32 + i, 0xc04030); V.put(cx + 34 - i * 2 - d, gy - 32 + i, 0xc04030); } }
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
      const ground = k.layer(WORLD_W, 100);
      D.paintLand(ground, {
        top: 170, line: (x) => (x < 500 ? 219 + (vnoise(x / 7, 1, 1104) - 0.5) * 3 : 190 + Math.sin(x / 50) * 3), seed: 1101,
        cols: [0xb48c7c, 0x9c7468, 0x7c5854, 0x5c4044, 0x402c34], marks: [['stone', 3.4, [0xd8b49c, 0x84605c, 0x382830]], ['crack', 0.8, [0, 0, 0x4c343c]], ['grass', 0.8, [0xa89870, 0x746850, 0x443c38], (x) => x > 560]],
      });
      // the mount entire, black against the fire: a broken cone
      const mount = k.layer(700, 200), peak = 400;
      D.paintRange(mount, { ridge: (x) => 24 + Math.abs(x - peak) ** 1.12 * (x < peak ? 0.42 : 0.52) + (vnoise(x / 18, 0, 1102) - 0.5) * 26 * clamp(Math.abs(x - peak) / 60, 0.2, 1) + (vnoise(x / 4, 0, 1105) - 0.5) * 5, cols: [0x74505c, 0x4c3444, 0x302432, 0x1c1622], light: 1, grain: 20, seed: 1103 });
      // thick darkness: the wall of cloud behind the tablets
      const gloom = k.layer(640, 240);
      for (let y = 0; y < 240; y++) for (let x = 0; x < 640; x++) { const b = vnoise(x / 46, y / 26, 1106) * 0.6 + vnoise(x / 17, y / 10, 1107) * 0.28 + vnoise(x / 7, y / 5, 1108) * 0.12, glow = Math.max(0, 1 - Math.hypot((x - 280) / 190, (y - 190) / 120)); if (x > 520 && b < (x - 520) / 120) continue; gloom.put(x, y, [0x100a12, 0x1c1018, 0x2e1820, 0x4a2426, 0x743a2c, 0xa05c38][clamp(Math.floor(b * 3.6 - 0.8 + glow * 2.1 + bayer(x, y) * 0.8), 0, 5)]); }
      return { ground, mount, gloom, tablets: [paintTablet(k, 1130), paintTablet(k, 1131)], mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, n = n_(s.cur), v = s.vt, sky = skyName(n);
      D.daylight(f, s, SKIES, sky, HORIZON, 3);
      f.camera(s.track('cam', n <= 17 ? 0 : PLAIN, 3));
      f.haze = 0.06; f.wash = 0.7;
      const fall = sky === 'dawn' ? 0 : 1, near = s.track('near', n <= 17 ? 1 : 0, 2);
      if (sky === 'dawn') D.shine(f, 60, 168, { r: 7 }); else D.overcast(f);
      const px = f.sx(670, 0.5), burn = s.track('burn', fall, 3); // the summit on the screen
      if (burn > 0.02) { const F = f.at(0).as('fire'); for (const [dx, w, h] of [[-20, 14, 30], [2, 18, 36], [24, 14, 30]]) D.fire(F, t + dx, Math.round(px) + dx, 38 + Math.abs(dx) * 0.4, w, h, burn); } f.light(670, 34, 220, 0.9 * burn, 0.5);
      f.layer(A.mount, 0.5, { x: 270, y: 0 });
      if (near > 0.01) f.layer(A.gloom, 0.6, { x: -40, reveal: near });
      f.layer(A.ground, 1, { y: 170 });
      const P = f.at(1);

      // the two tablets, and the lines that burn into them
      if (near > 0.01) {
        const T = f.at(1, { reveal: near }), lines = s.track('lines', linesBy(n), 1.2);
        [[14, 0], [360, 5]].forEach(([tx, first], i) => {
          f.layer(A.tablets[i], 1, { x: tx, y: 66, reveal: near });
          for (let l = 0; l < 5; l++) {
            const on = clamp(lines - (first + l), 0, 1), y0 = 66 + 34 + l * 25;
            for (let g = 0; g < 7; g++) { const bits = LETTERS[Math.floor(h2(g + l * 7 + first * 9, 1140) * LETTERS.length)]; for (let b = 0; b < 20; b++) if (bits >> (19 - b) & 1) { const x = tx + 14 + g * 11 + (b % 4) * 2, y = y0 + (b >> 2) * 3; for (let j = 0; j < 3; j++) for (let k = 0; k < 2; k++) { if (on > (g + 0.5) / 7) T.glow(x + k, y + j, on < 1 ? [1, 0.97, 0.85] : [1, 0.76, 0.34], 1); else T.put(x + k, y + j, 0x40363e); } } }
            if (on > 0.5) f.light(tx + 53, y0 + 6, 50, 0.16, 1);
          }
        });
        f.light(240, 190, 170, near * 1.1, 1);
      }

      // each word acted between them; and once more at dawn, gods of silver and gold (20:23)
      for (const k of [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17]) { const a = s.track(`v${k}`, n === k ? 1 : 0, 1); if (a > 0.01) vision(f, k, a, t); }
      const gods = s.track('v23', n === 23 ? 1 : 0, 1); if (gods > 0.01) visionAt(f, 23, gods, t, 900);

      // the altar of earth, then of unhewn stone (20:24-26)
      if (n >= 24) {
        const A2 = f.at(1).as('altar'), ax = ALTAR;
        if (n === 24) { for (let y = 0; y < 26; y++) { const half = 30 + y * 0.5; for (let d = -half; d <= half; d++) if (y > vnoise(d / 6, 2, 1150) * 5) A2.put(ax + d, FEET - 22 + y, [0xd8a884, 0xac7c60, 0x7c5448][clamp(Math.floor(d / half + 0.8 + vnoise(d / 5, y / 3, 1151) - (y < 5 ? 0.8 : 0)), 0, 2)]); } D.creature(P, 'sheep', ax - 52, FEET + 12, { dir: 1 }); D.creature(P, 'ox', ax + 58, FEET + 8, { dir: -1 }); }
        else for (let r = 0; r < 4; r++) for (let i = 0; i < 6; i++) { const sx = ax - 29 + i * 11.5 + (r % 2) * 5 + h2(i, r) * 3, sy = FEET - 2 - r * 7, w = 6 + h2(r, i) * 2; A2.ellipse(sx, sy, w, 4.6, (x, y) => (y < sy - 2 ? 0xf0dccc : x > sx + w * 0.4 || y > sy + 2 ? 0x74606c : 0xb8a0a0)); }
        D.fire(f.at(1).as('fire'), t, ax, FEET - (n === 24 ? 20 : 27), 12, 24);
        if (n === 25) { for (let i = 0; i < 20; i++) A2.rect(ax + 48 + i, FEET + 10 - i * 0.2, 1, 2, 0x8c6040); A2.rect(ax + 66, FEET + 2, 7, 9, 0x9ca4b4); } // the tool laid by, unused
        if (n === 26) for (let i = 0; i < 46; i++) A2.rect(ax + 38 + i, FEET - 24 + i * 0.6, 1, 28 - i * 0.6, (x, y) => (y < FEET - 22 + i * 0.6 ? 0xd8a884 : 0x8c6454));
        f.light(ax, FEET - 34, 110, 0.6, 1);
      }

      if (n >= 18) people(f, t, n, v);
      if (near > 0.01) nearCrowd(f, t, near);
      D.drawCast(f, s, A.mem, castFor(s), START, { feet: () => FEET, walk: () => ({}) });
      A.n = n; A.px = px; A.dark = s.track('dark', n === 21 ? 1 : 0, 3);
    },

    post(f, s, A) {
      const t = s.now, n = A.n;
      // smoke off the mount, and the thick darkness that Moses walks into (20:21)
      if (f.camX > 200) for (let i = 0; i < 46; i++) { const k = (t * 0.12 + h2(i, 9)) % 1; f.puff(A.px - 20 + h2(i, 10) * 40 + k * 50 + Math.sin(t * 0.5 + i) * 6, 24 - k * 34, 6 + k * 12, 0.4 * (1 - k), 0x241a24); }
      if (A.dark > 0.01) { const cx = f.sx(DARK + 30, 1); for (let y = 60; y < 262; y++) for (let x = Math.max(0, Math.floor(cx - 130)); x < 480; x++) { const d = 1.15 - Math.hypot((x - cx) / 120, (y - 190) / 100) + (vnoise(x / 18 + t * 0.2, y / 12, 1160) - 0.5) * 0.7; if (d * A.dark > bayer(x, y)) f.blend(x, y, 0x0c0810, 0.8); } }
      // lightning when the people draw back (20:18-21)
      if (n >= 18 && n <= 21) { const seed = Math.floor(t * 1.5); if ((t * 1.5) % 1 < 0.15) { let x = 60 + h2(seed, 8) * 380, y = 0; while (y < 170) { const nx = x + (h2(seed, y) - 0.5) * 20, ny = y + 8; for (let k = 0; k < 8; k++) f.add(Math.round(lerp(x, nx, k / 8)), Math.round(lerp(y, ny, k / 8)), 0.9, 0.9, 1); x = nx; y = ny; } } }
    },
  });
})(globalThis.Diorama);
