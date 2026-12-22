// 1 Samuel 3. The boy Samuel sleeps in the house of the LORD at Shiloh, near the ark, while the lamp still burns;
// old Eli, nearly blind, sleeps in his own place. Three times the boy hears his name and runs to Eli. The third
// time Eli understands, and tells him what to answer. The LORD comes and stands there and calls him, and what he
// says is hard: the end of Eli's house. In the morning Samuel opens the doors, and has to tell it.
// Its own: one flame. A long dark hall under roof beams, the seven lamps at one end and an old man's bed at the
// other, and a small boy crossing the dark between them; almost all of it unlit until the light that comes and
// stands there. Then two cedar doors, opened on the morning.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, lerp, bayer } = D;
  const SKIES = {
    eve: { cols: [0x3a2c3c, 0x3a2c3c, 0x3a2c3c, 0x3a2c3c, 0x3a2c3c], amb: [0.62, 0.52, 0.56] },
    night: { cols: [0x0c1024, 0x0c1024, 0x101630, 0x141c38, 0x182040], amb: [0.36, 0.38, 0.56] },
    came: { cols: [0x202848, 0x202848, 0x283254, 0x303c60, 0x3c4870], amb: [0.62, 0.62, 0.74] },
    dawn: { cols: [0x8ca4cc, 0xbcc0d0, 0xe8ccc0, 0xfcdcac, 0xffecc0], amb: [0.86, 0.78, 0.74] },
    day: { cols: [0x5494d0, 0x88b8dc, 0xbcd8dc, 0xe4e4cc, 0xf4ecc8], amb: [1.08, 1.04, 0.94] },
    gold: { cols: [0x5878b0, 0x98a4c4, 0xe0c0a8, 0xfcd490, 0xffe8a8], amb: [1.04, 0.94, 0.82] },
  };
  const skyOf = (n) => (n === 1 ? 'eve' : n <= 9 ? 'night' : n <= 14 ? 'came' : n <= 18 ? 'dawn' : n <= 20 ? 'day' : 'gold');

  // ================================================================ the hall: Eli's place, the doors, the lamps and the veil
  const W = 840, FL = 206, DOOR = [330, 426], LAMP = [628, 160], MAT = 560, BED = 96;
  function paintHall(k) {
    const L = k.layer(W, 270);
    for (let y = 0; y < 270; y++) for (let x = 0; x < W; x++) {
      if (y >= FL) { const p = (y - FL) / 64, joint = (y - FL) % 16 < 1 || (x + Math.floor((y - FL) / 16) * 31) % 62 < 1; L.put(x, y, joint ? 0x4c4044 : mixc(0xa08c80, 0x6c5a5c, p + (h2(Math.floor((x + Math.floor((y - FL) / 16) * 31) / 62), Math.floor((y - FL) / 16)) - 0.5) * 0.24)); continue; }
      if (x >= DOOR[0] && x < DOOR[1] && y > 66) continue; // open to the morning when the doors are
      if (y < 40) { const beam = x % 58 < 16; L.put(x, y, y > 34 ? 0x2c1e20 : beam ? (x % 58 < 3 ? 0xa87850 : x % 58 > 13 ? 0x4c3428 : 0x7c563c) : mixc(0x3c2c2c, 0x241a20, y / 40)); continue; }
      const row = Math.floor((y - 40) / 14), off = (row % 2) * 19, joint = (y - 40) % 14 < 1 || (x + off) % 38 < 1;
      L.put(x, y, joint ? 0x64504c : mixc(0xb09880, 0x84705f, h2(row, Math.floor((x + off) / 38)) * 0.6 + (bayer(x, y) - 0.5) * 0.16));
    }
    for (const x of [DOOR[0] - 10, DOOR[1]]) { L.rect(x, 58, 10, FL - 58, 0x8c6040); L.rect(x, 58, 3, FL - 58, 0xc08c5c); } L.rect(DOOR[0] - 14, 54, DOOR[1] - DOOR[0] + 28, 12, 0x9c6c48); L.rect(DOOR[0] - 14, 54, DOOR[1] - DOOR[0] + 28, 3, 0xd0a070);
    // Eli's place: a low bed under a woven hanging, a stool, his staff
    for (let y = 70; y < 166; y++) for (let x = 40; x < 190; x++) L.put(x, y, y < 73 || y > 162 ? 0xc89c60 : Math.floor((y + Math.abs((x % 24) - 12)) / 12) % 3 === 0 ? 0x8c4840 : Math.floor((y + Math.abs((x % 24) - 12)) / 12) % 3 === 1 ? 0x4c5470 : 0xc4a474);
    L.rect(30, 212, 170, 20, 0x6c4836); L.rect(30, 212, 170, 4, 0xa07450); L.rect(36, 200, 158, 13, 0xd8ccb8); L.rect(36, 200, 158, 3, 0xf4ecdc); L.ellipse(56, 199, 18, 8, 0xe8dcc8); for (const x of [36, 186]) L.rect(x, 230, 8, 14, 0x583a2c);
    // the veil, blue and purple and scarlet, before the ark
    for (let y = 48; y < FL + 4; y++) for (let x = 706; x < W; x++) { const fold = Math.sin(x / 6.5 + Math.sin(y / 50) * 0.5); L.put(x, y, y < 52 ? 0xe0b048 : mixc([0x3c4c9c, 0x743c84, 0xa8343c][Math.floor((y - 52) / 15) % 3], 0x181428, 0.3 - fold * 0.25)); }
    for (const [cx, dir] of [[752, 1], [806, -1]]) { for (let i = 0; i < 24; i++) { L.line(cx, 130 - i, cx - dir * (8 + i * 0.7), 112 - i * 1.7, i % 3 ? 0xd8a848 : 0xf4d484, 1); } L.ellipse(cx, 134, 6, 15, 0xe0b458); L.ellipse(cx + dir * 2, 114, 5, 5, 0xf0cc78); }
    // his mat
    L.poly([[MAT - 66, 232], [MAT + 40, 232], [MAT + 52, 246], [MAT - 60, 246]], (x, y) => ((x + y * 2) % 14 < 7 ? 0xa88c5c : 0x8c7048));
    return L;
  }
  function lampstand(f, t, k, edge) {
    const P = f.at(1), S = edge ? P : P.as('lamps'), [x, y] = LAMP, G = [0xffe08c, 0xe0ac44, 0xa87428];
    S.rect(x - 2, y - 44, 5, 88, G[1]); S.rect(x - 2, y - 44, 1, 88, G[0]); S.poly([[x - 17, y + 48], [x + 18, y + 48], [x + 6, y + 38], [x - 5, y + 38]], G[1]);
    for (let r = 1; r <= 3; r++) for (let a = 0; a <= 36; a++) { const u = a / 36 * Math.PI / 2, X = Math.sin(u) * r * 13, Y = y + 10 - r * 3 + Math.cos(u) * r * 11 - r * 11 + 4; for (const s of [-1, 1]) { S.rect(x + s * X, Y - (a === 36 ? 0 : 0), 3, 2, s < 0 ? G[0] : G[2]); } }
    for (let i = -3; i <= 3; i++) { const lx = x + i * 13, top = y - 46; const by = y + 10 - Math.abs(i) * 14 + 4; if (i) S.rect(lx, top, 2, by - top, G[1]); S.rect(lx - 3, top - 2, 8, 3, G[0]); if (k > 0.02) D.fire(P.as('flame'), t + i * 3, lx + 1, top - 3, 1, 9 * k, k); }
    f.light(x, y - 54, 60 + 170 * k, 0.35 + 0.65 * k, 1);
  }
  function hall(f, s, A, t, v, n) {
    const atEli = n === 2 || n === 5 || n === 8 || n === 9 || (n === 6 && v > 1.2) || n >= 16;
    const cam = s.track('cam', atEli ? 0 : n === 15 ? 186 : n === 1 ? 330 : n >= 10 && n <= 14 ? 352 : 340, n === 5 || n === 6 || n === 8 ? 2.4 : 2.8);
    f.camera(cam); D.overcast(f);
    const open = s.track('doors', n > 15 || (n === 15 && v > 2) ? 1 : 0, 2.4), P = f.at(1);
    if (n >= 15) { f.layer(A.outside, 0.9, { x: 230, y: 90 }); }
    f.layer(A.hall, 1);
    // two cedar doors
    const half = (DOOR[1] - DOOR[0]) / 2, shown = Math.round(half * (1 - open * 0.8));
    for (const side of [0, 1]) for (let i = 0; i < shown; i++) { const x = side ? DOOR[1] - 1 - i : DOOR[0] + i, u = Math.floor(i / (shown / half)), skew = Math.round(open * i * 0.35); for (let y = 66 + skew; y < FL + skew * 0.6; y++) P.put(x, y, u % 12 === 0 ? 0x4c3024 : (y - 66) % 46 < 5 ? 0xc89850 : u > half - 4 ? 0x6c4630 : (u % 12 < 3 ? 0xa87850 : 0x8c5c3c)); }
    if (open > 0.05) { f.light(378, 150, 210 * open, 1 * open, 1); f.light(378, 230, 150 * open, 0.7 * open, 1); for (let y = FL; y < 270; y++) { const w = 20 + (y - FL) * 1.3; for (let x = Math.round(378 - w); x < 378 + w; x++) if (bayer(x, y) < open * 0.5) P.put(x, y, 0xf8dca8); } }
    const flame = s.track('flame', n === 1 ? 1 : n <= 2 ? 0.6 : n <= 9 ? 0.42 : n <= 13 ? 0.5 : n === 14 ? 0.2 : 0, 2.5);
    lampstand(f, t, flame, n >= 15);
    // a night-light by Eli
    if (n >= 2 && n <= 9) { P.ellipse(214, 208, 7, 3, 0xb47850); P.rect(212, 210, 5, 24, 0x7c5840); D.fire(P.as('flame'), t + 9, 216, 205, 1, 7, 1); f.light(206, 196, 130, 0.72, 1); }
    // called by name: a brightness close to him; and then the LORD comes, and stands (3:10)
    const call = (n === 4 || n === 6 || n === 8) && v < 1.8 ? 1 : 0, voice = s.track('voice', call, 0.8), came = s.track('came', n >= 10 && n <= 14 ? (n === 14 ? 0.55 : n === 11 ? 1.35 : 1) : 0, 3);
    if (voice > 0.02) f.light(MAT + 20, 130, 130, 1.1 * voice, 1);
    if (came > 0.02) { f.light(690, 90, 260, 1.2 * came, 1); f.light(690, 180, 130, 0.9 * came, 1); }
    // what he is told: a house, and it goes dark (3:12-13)
    const told = s.track('told', n === 12 || n === 13 ? 1 : 0, 1.5);
    if (told > 0.02) { const V = f.at(1, { reveal: told * 0.85, shadow: false }).as('vision'), c = 0x40304c; for (const [i, x] of [470, 502].entries()) if (n === 13) { D.PEOPLE.dim = { skin: [c, c, c], hair: [c, c], beard: true, wear: 'tunic', cloth: [c, c, c] }; D.person(D.scaled(V, x, 176, 3), x, 176, { who: 'dim', figure: 'vision', dir: i ? -1 : 1, hand: [8, -14], blink: true }); } if (n === 12) { V.poly([[446, 176], [534, 176], [534, 126], [446, 126]], c); V.poly([[440, 126], [540, 126], [490, 96]], c); V.rect(482, 148, 16, 28, 0xb09880); const u = Math.min(1, v / 3); for (let j = 0; j < 80 * u; j++) V.rect(490 + Math.sin(j * 0.6) * 5, 96 + j, 3, 1, 0xf0dcc0); } }
    // the boy and the old man
    const cast = {}, runs = n === 5 || n === 6 || n === 8, there = (n === 5 && v < 4.2) || (n === 6 && v > 1.2) || (n === 8 && v > 1.2);
    const awake = (n === 4 && v > 1) || (n === 6 && v < 1.2) || (n === 8 && v < 1.2);
    cast.samuel = { y: n >= 10 && n <= 14 ? 246 : 243, scale: 3, x: n === 1 ? 590 : n === 9 ? 226 : n === 15 ? (v < 1 ? MAT : 378) : n >= 16 ? 218 : there || n === 5 ? 224 : MAT, dir: n === 1 || (n >= 10 && n <= 14) ? 1 : n === 7 ? 1 : -1,
      pose: n === 2 || n === 3 || (n === 4 && v < 1) ? 'lie' : awake || n === 7 ? 'sit' : n >= 10 && n <= 14 ? 'kneel' : 'stand', blink: n === 2 || n === 3 ? true : undefined, look: n === 1 || n === 10 || n === 11 || n === 4 ? 'up' : n === 13 || n === 14 || n === 16 || n === 17 ? 'down' : 'ahead',
      hand: { 1: [8, -21], 4: v > 1 ? [6, -13] : null, 5: [8, -12], 6: v > 1.2 ? [7, -15] : null, 8: v > 1.2 ? [8, -14] : null, 10: [5, -12], 11: [4, -18], 14: [3, -13], 18: [7, -13] }[n] || null };
    const lying = n === 2 || n === 3 || n === 4 || n === 7;
    if (n < 10 || n >= 15) cast.eli = { y: lying ? 208 : n >= 16 ? 238 : 214, x: lying ? 112 : 128, scale: 4, old: true, dir: 1, pose: lying || n === 15 ? 'lie' : 'sit', blink: true, look: n === 18 ? 'down' : 'ahead', hand: { 5: [9, -8], 6: [9, -9], 8: [9, -13], 9: [10, -13], 16: [9, -10], 17: [10, -14], 18: [4, -5] }[n] || null };
    if (n >= 16) cast.eli.y = 214;
    if (n === 15) cast.eli.y = 208, cast.eli.x = 112;
    D.drawCast(f, s, A.mem, cast, { samuel: MAT, eli: 112 }, { walk: () => ({ pace: 170, max: 2.6 }), fade: 1, wind: 0 });
    A.cam = cam; A.came = came; A.open = open;
  }

  // ================================================================ Shiloh among its hills (3:19-21)
  function paintShiloh(k) {
    const L = k.layer(560, 270);
    for (const [i, cols] of [[0, [0xb8c4c0, 0xa0b0b0, 0x8898a0, 0x748490]], [1, [0xc4c890, 0xa8b078, 0x8a9464, 0x707c54]]]) D.paintRange(L, { ridge: (x) => 84 + i * 28 + Math.sin(x / (60 + i * 26) + i) * 16 + vnoise(x / 24, 0, 3701 + i) * 9, cols, foot: i ? 0xd0d09c : 0xc8d0c4, grain: 28, light: -1, seed: 3703 + i });
    D.paintLand(L, { top: 0, line: (x) => 164 - Math.exp(-(((x - 390) / 120) ** 2)) * 30, seed: 3705, cols: [0xc4c484, 0xb0b46c, 0x98a05c, 0x808c4e, 0x6a7842], marks: [['grass', 14, [0xd4d890, 0x90a058, 0x5c6c3c]], ['stone', 4, [0xf0e8d0, 0xb8b09c, 0x747060]]], over: (x, wy) => D.trail(x, wy, 226 - (x - 250) * 0.42, 9, [0xe8d8b0, 0xd0bc90], 3706) });
    for (let y = 104; y < 150; y++) for (let x = 330; x < 452; x++) { const roof = y < 116; if (roof && (x < 336 || x > 446)) continue; L.put(x, y, roof ? (y < 107 ? 0x6c5450 : 0x4c3c44) : x % 13 < 2 ? 0xd8a848 : x < 358 ? (Math.floor(x / 4) % 3 ? 0x5a549c : 0x9c3c54) : 0xd8ccb4); } // the house of the LORD at Shiloh, boards and curtains
    L.rect(326, 148, 130, 5, 0xa89880);
    return L;
  }
  function shiloh(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, n === 21 ? 344 : 110, n === 21 ? 60 : 28, { r: 13, halo: 100 }); D.drift(f, t, A.cloud, 0.2, 3, { y: 4 }); f.layer(A.shiloh, 1, { x: -40 });
    const glory = s.track('glory', n === 21 ? 1 : 0, 3); if (glory > 0.02) { f.light(350, 116, 190, 1.2 * glory, 1); }
    D.place(f, A.olive, 60, 190);
    const come = s.track('come', n >= 20 ? 1 : 0, 5);
    D.drawCrowd(f, s, A.mem, 'israel', 24, (i) => (n < 20 ? (i < 5 ? { x: 220 + i * 34, y: 204 + (i % 2) * 14, scale: 2, dir: -1, look: 'ahead' } : null) : i < 12 ? { x: 214 + (i % 6) * 44 + (i > 5 ? 20 : 0), y: 206 + (i > 5 ? 34 : 0), scale: 3, dir: -1, pose: n === 21 && i % 2 ? 'kneel' : 'stand', look: 'ahead' } : { x: Math.round(470 - (i - 12) * 20), y: Math.round(158 + (i - 12) * 2.6), scale: 1, dir: -1, pose: 'walk' }), { dur: 4 });
    D.drawCast(f, s, A.mem, { grown: { person: 'samuel', x: 132, y: 246, scale: 4, dir: 1, hold: n === 19 ? null : 'staff', look: n === 21 ? 'up' : 'ahead', hand: n === 19 ? [8, -16] : n === 20 ? [7, -14] : null } }, { grown: 132 }, { wind: 1 });
    A.came = 0; A.open = 0;
  }

  D.scene({
    id: 'samuel',
    textArea: 'top',
    verses: {
      '3:1': 'The boy Samuel reaches up to tend the seven lamps in the house of the LORD; in those days there was no open vision.',
      '3:2': 'Eli lies down in his place, his eyes grown so dim he cannot see.',
      '3:3': 'The lamp of God has not yet gone out, and Samuel is asleep on his mat near the ark.',
      '3:4': 'A brightness, and his name. The boy sits up: here I am.',
      '3:5': 'He runs the length of the dark hall to Eli: here I am, for you called me. I did not call; lie down again.',
      '3:6': 'Samuel! He gets up and goes to Eli again. I did not call, my son.',
      '3:7': 'He sits awake on his mat; Samuel does not yet know the LORD.',
      '3:8': 'A third time he comes to the old man’s bed, and Eli understands who is calling the boy.',
      '3:9': 'Go, lie down; and if he calls you, say: speak, LORD, for your servant hears.',
      '3:10': 'The LORD comes and stands there, calling: Samuel, Samuel. The boy kneels in the light: speak, for your servant hears.',
      '3:11': 'He puts a hand to his ear: I will do a thing in Israel that will make both ears of everyone who hears it tingle.',
      '3:12': 'The shadow of a house stands on the wall, and a crack runs down it: all I have spoken against Eli’s house.',
      '3:13': 'The shadows of two sons: he knew what they did, and he did not restrain them.',
      '3:14': 'The light sinks, and the boy’s hand covers his face: it shall not be purged with sacrifice for ever.',
      '3:15': 'Samuel lies until morning, then opens the doors of the house of the LORD, and is afraid to tell Eli.',
      '3:16': 'Samuel, my son, Eli calls. Here I am, he says, looking at the floor.',
      '3:17': 'The old man holds out his hand: what did he say to you? Hide nothing from me.',
      '3:18': 'Samuel tells him everything. Eli bows his head: it is the LORD; let him do what seems good to him.',
      '3:19': 'Samuel, grown, speaks to the people at Shiloh; the LORD lets none of his words fall to the ground.',
      '3:20': 'They come over the hills from Dan to Beer-sheba, and know that he is a prophet.',
      '3:21': 'Light stands over the house at Shiloh: the LORD has shown himself to Samuel there again.',
    },
    setup(k) {
      const cloud = k.layer(620, 70), outside = k.layer(260, 140); D.paintCloud(cloud, 'cirrus', 3710, [0xffffff, 0xe4ecf0, 0xc8d8e4], 0.5);
      D.paintLand(outside, { top: 90, line: (x) => 160 + Math.sin(x / 40) * 6, seed: 3711, cols: [0xc0c098, 0xa8b080, 0x909c6c, 0x788858], marks: [['grass', 12, [0xd4d8a0, 0x90a068, 0x5c6c48]]] });
      return { mem: {}, hall: paintHall(k), shiloh: paintShiloh(k), cloud, outside, olive: D.paintPlant(k, 'oak', 3712, 1, [0xc8d0a8, 0x98a880, 0x6e8462, 0x4e6650]) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), out = n >= 19;
      f.place(out ? 'shiloh' : 'hall');
      D.daylight(f, s, SKIES, skyOf(n), out ? 140 : 180, 2.5);
      f.haze = 0.1; f.wash = 0.5;
      (out ? shiloh : hall)(f, s, A, t, v, n);
      A.n = n;
    },
    post(f, s, A) {
      const t = s.now;
      if (A.came > 0.02) { D.shaft(f, t, 690 - A.cam, 236, 0.9 * A.came, { spread: 46, lean: 0, color: 0xfff4d8 }); D.particles(t, 0.12, 4, (i, age, u) => { const a = Math.sin(u * Math.PI) * 0.8 * A.came; f.add(690 - A.cam + (h2(i, 51) - 0.5) * 150, 220 - age * 26, a, a * 0.92, a * 0.7); }); }
      if (A.open > 0.1) D.shaft(f, t, 378 - A.cam, 250, 0.5 * A.open, { spread: 60, lean: 14, color: 0xffe8c0 });
    },
  });
})(globalThis.Diorama);
