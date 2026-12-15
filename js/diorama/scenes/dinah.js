// Genesis 34. Before the gate of Shechem, close under its white rampart. Dinah goes out to see the
// daughters of the land; Shechem, the prince, takes her in through the gate and violates her, then
// wants her for his wife. Jacob hears and holds his peace; his sons come in from the field, furious.
// Hamor and Shechem come out to bargain; the brothers answer with deceit: let every male be
// circumcised. The men of the city agree at their gate. On the third day, while they are in pain,
// Simeon and Levi go up by night with swords, kill every male, and bring Dinah out; the others plunder
// the city. Jacob rebukes them, and they answer: should he treat our sister as a harlot?
// Its own: a gate. The dark mouth in the city's rampart is the stage, and what happens inside it is
// told only by what comes out: a girl led in, torchlight at night, smoke, captives and flocks at dawn.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);

  const SKIES = {
    day: { cols: [0x6c9cd0, 0x9cbcd8, 0xdce0d4, 0xf0ecd8, 0xf8f4e4], amb: [1.08, 1.04, 0.96] },
    evening: { cols: [0x404c8e, 0x806c9a, 0xd8887a, 0xf0a46c, 0xfcc484], amb: [0.96, 0.8, 0.7] },
    night: { cols: [0x060a1e, 0x0c1232, 0x161e44, 0x1e2850, 0x26305a], amb: [0.42, 0.44, 0.62] },
    smoke: { cols: [0x6a6a7a, 0x8a8088, 0xb09890, 0xc8a890, 0xd8b498], amb: [0.9, 0.8, 0.76] },
    dusk: { cols: [0x1e2452, 0x3a3060, 0x6a3a58, 0x9a4a4a, 0xb85e46], amb: [0.72, 0.58, 0.6] },
  };
  const skyName = (n) => (n <= 4 ? 'day' : n <= 7 ? 'evening' : n <= 24 ? 'day' : n <= 26 ? 'night' : n <= 29 ? 'smoke' : 'dusk');

  const GROUND = 214, GATE = 520, TENT = 110;
  const WALL_TOP = (x) => 70 + Math.sin(x / 80) * 3;
  function paintCity(k) {
    const L = k.layer(820, 270);
    for (let x = 0; x < 820; x++) {
      if (x < 300) continue; // the city stands on the right; the field and Jacob's tents on the left
      const top = WALL_TOP(x), slope = Math.max(0, 340 - x) * 1.2;
      for (let y = Math.floor(top + slope); y < GROUND; y++) {
        const wall = y < top + slope + 34, n = vnoise(x / 20, y / 10, 471) * 0.7 + bayer(x, y) * 0.4;
        const c = wall ? ((y - top) % 6 === 5 ? 0x8a6a54 : (x + Math.floor((y - top) / 6) * 5) % 12 === 0 ? 0x9a7a62 : 0xb8987a) : y - top - slope < 37 ? 0x7a6452 : [0xf2eadc, 0xe2d6c2, 0xc8baa2][clamp(Math.floor(n + (y - top) / 200), 0, 2)];
        L.put(x, y, c);
      }
      if ((x - 300) % 64 < 16) for (let y = Math.floor(top + slope) - 12; y < top + slope; y++) L.put(x, y, (x - 300) % 64 < 2 ? 0x7a5a48 : 0xb4947a);
    }
    // the city's houses showing over the wall, flat roofs climbing the mound
    for (let i = 0; i < 26; i++) {
      const x = 330 + i * 19 + Math.floor(h2(i, 1) * 8), w = 14 + Math.floor(h2(i, 2) * 10), h = 10 + Math.floor(h2(i, 3) * 26), base = WALL_TOP(x) + 2;
      for (let y = base - h; y < base; y++) for (let xx = x; xx < x + w; xx++) L.put(xx, y, y === base - h ? 0xfff4e4 : xx > x + w - 4 ? 0xb89c84 : (xx + y) % 13 === 0 ? 0xc8ae94 : 0xe4d0b4);
      if (h > 18) L.rect(x + 4, base - h + 6, 3, 4, 0x4a3830);
    }
    // two towers flanking the gate
    for (const tx of [GATE - 44, GATE + 22]) for (let y = 40; y < 130; y++) for (let x = tx; x < tx + 22; x++) L.put(x, y, y < 44 ? 0xfff0dc : (y - 40) % 6 === 5 ? 0x8a6a54 : x > tx + 17 ? 0x9a7a62 : 0xc4a486);
    // the gate: deep, its jambs of great stones
    for (let y = 120; y < GROUND; y++) for (let x = GATE - 26; x < GATE + 26; x++) {
      const jamb = x < GATE - 18 || x > GATE + 18, arch = y < 128 + Math.abs(x - GATE) * 0.1;
      L.put(x, y, jamb || arch ? ((x + y) % 9 === 0 ? 0x9a8a78 : 0xc8b8a0) : y > GROUND - 4 ? 0x3a2c26 : 0x1a1416);
    }
    D.paintLand(L, { top: 0, line: (x) => (x < 300 ? 150 + Math.sin(x / 40) * 4 : GROUND), seed: 472, cols: [0xccc49c, 0xb8b088, 0xa09c70, 0x88865c, 0x70704c],
      marks: [['grass', 20, [0xd0cc90, 0x9c9a60, 0x5c5c40], (x) => x < 360], ['stone', 6, [0xf0e8d4, 0xc0b49c, 0x847864]]],
      over: (x, y) => D.trail(x, y, GROUND + 8 + (GATE - x) * 0.06, 8, [0xe4d8bc, 0xd4c6a8], 473) });
    const tents = [0, 1].map((i) => D.paintTent(k, { w: 110 - i * 30, h: 56 - i * 12, poles: 3, cols: [0x5a4a48, 0x423634, 0x2c2426], stripe: i ? 0xa8c090 : 0x6a9ab8, open: [0.3, 0.7] }));
    return { L, tents };
  }
  const START = { dinah: TENT + 40, shechem: GATE + 10, hamor: GATE, jacob: TENT + 20, simeon: -30, levi: -40, b1: -20, b2: -30, women: GATE - 40, m1: GATE + 30, m2: GATE + 50 };
  function cast(n, v) {
    const at = {};
    const add = (key, person, x, y, o) => (at[key] = Object.assign({ person, x, y, dir: 1, scale: 3 }, o));
    // Dinah (34:1-2), and brought out of the gate by her brothers (34:26-31)
    if (n === 1) add('dinah', 'daughter', v < 3 ? 300 : GATE - 90, GROUND + 26, { cloth: [0xe8b8c8, 0xc890a4, 0x9a6878] });
    if (n === 2) add('dinah', 'daughter', GATE - 6, GROUND + 4, { cloth: [0xe8b8c8, 0xc890a4, 0x9a6878], look: 'down', fade: 3 });
    if (n >= 26) add('dinah', 'daughter', n === 26 ? GATE - 40 : GATE - 140, GROUND + 22, { cloth: [0xe8b8c8, 0xc890a4, 0x9a6878], dir: -1, look: 'down' });
    // Shechem, the prince
    if (n === 2) add('shechem', 'son2', GATE + 8, GROUND + 6, { dir: -1, hand: [8, -12], cloth: [0xd8b050, 0xa8843a, 0x7a5e28] });
    if (n === 3 || n === 4) add('shechem', 'son2', GATE - 30, GROUND + 20, { dir: n === 4 ? 1 : -1, cloth: [0xd8b050, 0xa8843a, 0x7a5e28], hand: n === 4 ? [8, -14] : null, look: n === 3 ? 'down' : 'ahead' });
    if (n >= 11 && n <= 19) add('shechem', 'son2', GATE - 160, GROUND + 24, { dir: -1, cloth: [0xd8b050, 0xa8843a, 0x7a5e28], hand: n === 11 || n === 12 ? [8, -14] : null, smile: n === 18 || n === 19 });
    if (n >= 20 && n <= 24) add('shechem', 'son2', GATE + 24, GROUND + 18, { dir: -1, cloth: [0xd8b050, 0xa8843a, 0x7a5e28] });
    // Hamor, his father
    if (n === 4) add('hamor', 'abimelech', GATE + 26, GROUND + 14, { dir: -1, old: true, cloth: [0x8a6a9a, 0x6a4e7a, 0x4a3658] });
    if (n >= 6 && n <= 19) add('hamor', 'abimelech', n === 6 ? GATE - 120 : GATE - 190, GROUND + 18, { dir: -1, old: true, cloth: [0x8a6a9a, 0x6a4e7a, 0x4a3658], hand: n >= 8 && n <= 10 ? [8, -14] : null, smile: n === 18 });
    if (n >= 20 && n <= 24) add('hamor', 'abimelech', GATE - 10, GROUND + 22, { dir: -1, old: true, cloth: [0x8a6a9a, 0x6a4e7a, 0x4a3658], hand: n >= 20 && n <= 23 ? [8, -16] : null });
    // Jacob at his tent
    if (n >= 5 && n <= 19 || n >= 30) add('jacob', 'jacob', TENT + 50, GROUND + 30, { pose: n === 5 ? 'sit' : 'stand', look: n === 5 ? 'down' : 'ahead', hand: n === 30 ? [8, -14] : null, old: true });
    // Jacob's sons: in from the field (34:7), answering (34:13-17), going up by night (34:25), back (34:30-31)
    const sons = (n >= 7 && n <= 19) || n >= 25;
    if (sons) {
      const nightRaid = n === 25, inGate = n === 26;
      const sx = nightRaid ? GATE - 60 : inGate ? GATE - 20 : n >= 27 && n <= 29 ? GATE + 90 : TENT + 130;
      add('simeon', 'son', sx, GROUND + 26, { dir: n >= 30 ? -1 : 1, hand: n === 7 ? [6, -22] : n >= 13 && n <= 17 ? [8, -14] : n === 31 ? [7, -16] : null, look: n === 30 ? 'down' : 'ahead', hold: nightRaid || inGate ? 'knife' : undefined });
      add('levi', 'jubal', sx + 24, GROUND + 16, { dir: n >= 30 ? -1 : 1, hand: n === 7 ? [5, -22] : null, hold: nightRaid || inGate ? 'knife' : undefined, look: n === 30 ? 'down' : 'ahead' });
      if (!nightRaid && !inGate) { add('b1', 'son2', sx - 30, GROUND + 12, { dir: 1, cloth: [0xa8b890, 0x84966e, 0x5e6e50] }); add('b2', 'cainan', sx - 54, GROUND + 22, { dir: 1 }); }
    }
    // the men of the city at their gate (34:20-24)
    if (n >= 20 && n <= 24) { add('m1', 'son2', GATE + 50, GROUND + 10, { dir: -1, hand: n === 24 ? [6, -20] : null }); add('m2', 'jabal', GATE + 76, GROUND + 22, { dir: -1, hand: n === 24 ? [6, -20] : null }); }
    // the bargain, verse by verse: who speaks, and how (34:8-24)
    const say = { 8: ['hamor', [8, -14]], 9: ['hamor', [6, -22]], 10: ['hamor', [9, -8]], 11: ['shechem', [8, -14]], 12: ['shechem', [6, -22]], 13: ['simeon', [8, -12]], 14: ['levi', [8, -14]], 15: ['simeon', [6, -22]], 16: ['b1', [8, -14]], 17: ['simeon', [9, -8]], 21: ['hamor', [6, -22]], 22: ['shechem', [8, -14]], 23: ['hamor', [9, -10]] }[n];
    if (say && at[say[0]]) { for (const key of Object.keys(at)) if (key !== 'jacob') at[key].hand = null; at[say[0]].hand = say[1]; at[say[0]].look = 'ahead'; }
    if (n === 10 && at.hamor) at.hamor.dir = 1;
    if (n === 17 && at.simeon) at.simeon.dir = -1;
    if (n === 18) { if (at.hamor) at.hamor.smile = true; if (at.shechem) at.shechem.smile = true; }
    if (n === 19 && at.shechem) at.shechem.x = GATE - 70;
    return at;
  }
  D.scene({
    id: 'dinah',
    textArea: 'top',
    verses: {
      '34:1': 'Shechem’s white rampart, its gate open. Dinah, Leah’s daughter, goes out from her father’s tents to see the daughters of the land.',
      '34:2': 'Shechem son of Hamor, prince of the land, sees her; he takes her in through the gate, and lies with her by force.',
      '34:3': 'His soul clings to Dinah; he loves the girl, and speaks tenderly to her.',
      '34:4': 'He goes to his father Hamor at the gate: get me this girl for my wife.',
      '34:5': 'Evening. Jacob hears that his daughter has been defiled. His sons are with the cattle in the field; he sits at his tent and holds his peace.',
      '34:6': 'Hamor, Shechem’s father, comes out to speak with Jacob.',
      '34:7': 'Jacob’s sons come in from the field and hear it; they are grieved and very angry, for this was an outrage in Israel.',
      '34:8': 'Day. Hamor speaks with them: my son’s soul longs for your daughter; give her to him to wife.',
      '34:9': 'Make marriages with us: give your daughters to us, and take ours.',
      '34:10': 'Dwell with us; the land is before you. Trade in it, and get possessions.',
      '34:11': 'Shechem steps forward: let me find favour in your eyes; whatever you say I will give.',
      '34:12': 'Ask me ever so much dowry and gift; only give me the girl to wife.',
      '34:13': 'The sons of Jacob answer them deceitfully, because he defiled their sister.',
      '34:14': 'We cannot give our sister to a man who is uncircumcised; that would be a disgrace to us.',
      '34:15': 'Only on this will we consent: that every male of you be circumcised as we are.',
      '34:16': 'Then we will give you our daughters and take yours, and become one people.',
      '34:17': 'But if you will not, we will take our daughter and be gone.',
      '34:18': 'Their words please Hamor and Shechem.',
      '34:19': 'The young man does not delay, for he delights in Jacob’s daughter.',
      '34:20': 'Hamor and Shechem come to the gate of their city and speak to its men.',
      '34:21': 'These men are peaceable; let them dwell and trade here, for the land is wide enough.',
      '34:22': 'Only on this will they consent: that every male among us be circumcised.',
      '34:23': 'Will not their cattle and goods and beasts be ours? Only let us agree.',
      '34:24': 'All who go out of the gate listen and lift their hands, and every male is circumcised.',
      '34:25': 'Night, the third day, while they are in pain. Simeon and Levi take their swords and go up to the city.',
      '34:26': 'Torchlight in the gate. They kill Hamor and Shechem, and bring Dinah out of Shechem’s house.',
      '34:27': 'Dawn under smoke. Jacob’s sons come on the slain and plunder the city, because their sister was defiled.',
      '34:28': 'Sheep, oxen and asses are driven out of the gate, and all that was in the city and the field.',
      '34:29': 'Their wealth, their little ones and their wives are led out captive.',
      '34:30': 'Jacob turns on Simeon and Levi: you have made me stink among the people of the land; I am few, they will destroy me.',
      '34:31': 'They answer: should he treat our sister as a harlot?',
    },

    setup(k) {
      return { city: paintCity(k), mem: {}, stars: D.makeStars(200, 700, 70) };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), sky = skyName(n);
      const { night } = D.daylight(f, s, SKIES, sky, 120, 3);
      f.camera(s.track('cam', n <= 4 ? 260 : n <= 7 ? 0 : n <= 19 ? 120 : n <= 24 ? 300 : n <= 29 ? 300 : 120, 4));
      f.haze = 0.1; f.wash = 0.7;
      if (sky === 'night') { D.overcast(f); D.moon(f, 380, 26, 0.25, 6); } else if (sky === 'smoke') D.overcast(f); else D.shine(f, n <= 7 ? 420 : 360, n <= 7 ? 90 : 24, { r: 11, halo: 70 });
      D.drawStars(f, t, A.stars, night);
      f.layer(A.city.L, 1);
      D.place(f, A.city.tents[0], TENT, GROUND + 10); D.place(f, A.city.tents[1], TENT + 120, GROUND + 4);
      const P = f.at(1);
      // the gate's darkness deepening when Dinah is taken in (34:2-3)
      // torchlight in the gate by night (34:26), and fire inside the city (34:27-29)
      const torch = s.track('torch', n === 26 ? 1 : 0, 1.5), burn = s.track('burn', n >= 27 && n <= 29 ? 1 : 0, 3);
      if (torch > 0.01) { f.light(GATE, GROUND - 30, 90, torch * 0.9, 1); P.glow(GATE - 8, GROUND - 40, [1, 0.7, 0.3], torch); P.glow(GATE - 8, GROUND - 41, [1, 0.86, 0.5], torch); }
      if (burn > 0.01) f.light(GATE + 60, 60, 220, burn * 0.5, 1);
      // flocks and herds driven out (34:28) and the captives led out (34:29)
      if (n === 28 || n === 29) {
        const u = clamp(v / 8, 0, 1);
        for (let i = 0; i < 10; i++) { const x = Math.round(GATE - 20 - u * 140 - i * 14), y = GROUND + 8 + (i % 3) * 6; D.creature(P, i % 4 === 0 ? 'ox' : i % 4 === 1 ? 'donkey' : 'sheep', x, y, { dir: -1, frame: t * 4 + i }); }
        if (n === 29) for (let i = 0; i < 4; i++) { const x = Math.round(GATE - 10 - u * 100 - i * 18), y = GROUND + 30 + (i % 2) * 4; D.person(D.scaled(P, x, y, 2), x, y, { who: i % 2 ? 'wife' : 'daughter2', figure: 'crowd', dir: -1, pose: 'walk', frame: t * 3 + i, look: 'down' }); }
      }
      D.drawCast(f, s, A.mem, cast(n, v), START, { walk: (k) => (n === 1 ? { pace: 50, max: 4 } : n === 7 ? { pace: 70, max: 3 } : { pace: 45, max: 4 }), wind: 0.5 });
      if (night > 0.3) f.light(GATE - 50, GROUND, 70, 0.35, 1);
      A.burn = burn; A.n = n;
    },

    post(f, s, A) {
      const t = s.now;
      if (A.burn > 0.01) D.particles(t, 0.15, 7, (i, age, k) => f.puff(f.sx(GATE - 40 + (i % 9) * 30, 1) + age * 4, 74 - age * 9, 4 + k * 12, A.burn * 0.55 * (1 - k), 0x5a5050));
    },
  });
})(globalThis.Diorama);
