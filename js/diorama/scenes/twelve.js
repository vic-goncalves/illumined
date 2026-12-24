// Genesis 49. Jacob calls his sons: gather yourselves together, that I may tell you what shall befall
// you in the last days. One by one they come to the bed, and each hears his word: Reuben unstable as
// water; Simeon and Levi, their swords; Judah a lion's whelp, the sceptre shall not depart from him,
// binding his foal to the vine; Zebulun by the haven of ships; Issachar a strong ass; Dan a serpent by
// the way; Gad a troop; Asher rich bread; Naphtali a hind let loose; Joseph a fruitful bough by a well,
// whose branches run over the wall; Benjamin a ravening wolf. Then: bury me with my fathers in the cave
// of Machpelah. He gathers up his feet into the bed, and breathes his last.
// Its own: twelve emblems. Round a dying man's bed his sons stand in a ring, and as each is named his
// blessing is drawn in light on the tent cloth above him, until at the end the lamp goes out.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const SKIES = { tent: { cols: [0x404c8e, 0x806c9a, 0xd8887a, 0xf0a46c, 0xfcc484], amb: [0.78, 0.7, 0.68] } };
  const FLOOR = 244, BED = [190, 214];
  // the twelve, in the order he speaks to them, where they stand in the ring, and which verses are theirs
  const SONS = [
    ['reuben', 'son', [3, 4]], ['simeon', 'jabal', [5, 7]], ['levi', 'jubal', [5, 7]], ['judah', 'cainan', [8, 12]], ['zebulun', 'enos', [13, 13]], ['issachar', 'mahalaleel', [14, 15]],
    ['dan', 'jared', [16, 18]], ['gad', 'shem', [19, 19]], ['asher', 'japheth', [20, 20]], ['naphtali', 'ham', [21, 21]], ['joseph', 'joseph', [22, 26]], ['benjamin', 'son2', [27, 27]],
  ];
  // two groups either side of the bed, in staggered rows
  const RING = SONS.map((_, i) => { const side = i < 6 ? 0 : 1, j = i % 6; return [side ? 320 + j * 26 + (j % 2) * 8 : 26 + j * 24 + (j % 2) * 8, FLOOR - 10 + (j % 3) * 12]; });

  function paintTent(k) {
    const L = k.layer(480, 270);
    const HAIR = [0x9a8a70, 0xc8b694, 0xd8c8a6, 0x8a3a30];
    for (let x = 0; x < 480; x++) for (let y = 0; y < 270; y++) {
      const roof = 40 + Math.sin(x / 120) * 5;
      L.put(x, y, y < roof ? (Math.floor((roof - y) / 10) % 3 === 2 ? HAIR[3] : HAIR[1]) : y < 200 ? ((Math.floor(x / 52) % 2) ? HAIR[2] : HAIR[1]) : (x + y) % 7 === 0 ? 0x4a3830 : 0x5a4436);
    }
    L.rect(BED[0] - 70, BED[1], 160, 10, (x, y) => (y === BED[1] ? 0xf0e4cc : 0xe0d4bc)); L.rect(BED[0] - 70, BED[1] + 10, 160, 6, PAL.wood[2]);
    for (const x of [BED[0] - 68, BED[0] + 86]) L.rect(x, BED[1] + 14, 4, 18, PAL.wood[3]);
    return L;
  }
  // the emblems, in light on the cloth above the bed
  function emblem(f, P, which, t, n) {
    const cx = 240, cy = 110, G = D.scaled(P.as('vision'), cx, cy + 30, 2), g = (x, y) => G.glow(x, y, [1, 0.9, 0.62], 1);
    const glowP = D.shapes({ put: (x, y) => g(x, y), glow() {} });
    switch (which) {
      case 'reuben': for (let i = -60; i <= 60; i++) for (let r = 0; r < 3; r++) g(cx + i, cy + r * 10 + Math.round(Math.sin(i / 8 + t * 2 + r) * (n === 4 ? 9 : 2))); if (n === 4) { for (let i = -30; i <= 30; i++) g(cx + i, cy - 24); for (const dx of [-30, 30]) for (let j = 0; j < 10; j++) g(cx + dx, cy - 24 + j); for (let j = 0; j < 8; j++) g(cx - 30, cy - 32 + j); } break;
      case 'simeon': case 'levi':
        if (n === 5) for (let i = -24; i <= 24; i++) { g(cx + i, cy + i * 0.8); g(cx - i, cy + i * 0.8); }
        else if (n === 6) { for (let r = 0; r < 5; r++) for (let i = -40 + (r % 2) * 6; i < 40 - r * 10; i += 12) for (let d = 0; d < 10; d++) g(cx + i + d, cy + 24 - r * 7); }
        else for (let i = 0; i < 24; i++) { g(cx - 80 + Math.round(h2(i, 1) * 160), cy - 10 + Math.round(h2(i, 2) * 40)); g(cx - 79 + Math.round(h2(i, 1) * 160), cy - 10 + Math.round(h2(i, 2) * 40)); }
        break;
      case 'judah':
        if (n === 8) for (let i = 0; i < 7; i++) D.person(glowP, cx - 60 + i * 20, cy + 28, { who: 'son', dir: 1, pose: i === 3 ? 'stand' : 'kneel' });
        else if (n === 9) D.creature(D.scaled(glowP, cx, cy + 20, 2), 'lion', cx, cy + 20, { dir: 1, pose: 'rest' });
        else if (n === 10) { for (let j = 0; j < 50; j++) g(cx, cy + 30 - j); for (let a = 0; a < 12; a++) g(cx + Math.round(Math.cos(a / 2) * 5), cy - 24 + Math.round(Math.sin(a / 2) * 5)); }
        else if (n === 11) { for (let j = 0; j < 40; j++) g(cx + 20 + Math.round(Math.sin(j / 5) * 3), cy + 30 - j); for (let b = 0; b < 6; b++) for (let c = 0; c < 3; c++) g(cx + 16 + c * 3, cy - 4 + b * 3); D.creature(D.scaled(glowP, cx - 30, cy + 28, 2), 'donkey', cx - 30, cy + 28, { dir: 1, pose: 'graze' }); }
        else { for (let dy = -8; dy <= 8; dy++) for (let dx = -6; dx <= 6; dx++) if (Math.abs(dx) < 6 - Math.abs(dy) * 0.3) { G.glow(cx - 30 + dx, cy + 10 + dy, [0.9, 0.4, 0.5], 1); G.glow(cx + 30 + dx, cy + 10 + dy, [1, 1, 0.95], 1); } }
        break;
      case 'zebulun': for (let i = -30; i <= 30; i++) { g(cx + i, cy + 14 + Math.round((i / 30) ** 2 * -6)); } for (let j = 0; j < 30; j++) g(cx, cy + 12 - j); for (let j = 0; j < 20; j++) for (let i = 0; i < 14 - j * 0.6; i++) g(cx + 1 + i, cy - 16 + j); for (let i = -60; i <= 60; i++) g(cx + i, cy + 22 + Math.round(Math.sin(i / 6 + t * 2) * 1)); break;
      case 'issachar': D.creature(D.scaled(glowP, cx, cy + 20, 2), 'donkey', cx, cy + 20, { dir: 1, pose: n === 15 ? undefined : 'graze' }); if (n === 15) for (const dx of [-12, 12]) for (let dy = -6; dy <= 6; dy++) for (let ex = -5; ex <= 5; ex++) g(cx + dx + ex, cy - 4 + dy); break;
      case 'dan': if (n === 16) { for (let i = -30; i <= 30; i++) g(cx + i, cy); for (let j = 0; j < 30; j++) g(cx, cy + j); for (const dx of [-30, 30]) for (let i = -8; i <= 8; i++) g(cx + dx + i, cy + 14 - Math.abs(i) * 0.2); break; } for (let i = -40; i <= 40; i++) { g(cx + i, cy + 10 + Math.round(Math.sin(i / 6 + t) * 6)); if (i > 36) g(cx + i, cy + 9 + Math.round(Math.sin(i / 6 + t) * 6)); } break;
      case 'gad': for (let i = 0; i < 9; i++) D.person(glowP, cx - 60 + i * 15, cy + 26, { who: 'son', dir: 1, pose: 'walk', frame: t * 3 + i }); break;
      case 'asher': for (let i = 0; i < 5; i++) for (let dy = -4; dy <= 4; dy++) for (let dx = -9; dx <= 9; dx++) if ((dx / 9) ** 2 + (dy / 4) ** 2 <= 1) g(cx - 48 + i * 24 + dx, cy + 10 + dy); break;
      case 'naphtali': D.creature(D.scaled(glowP, cx - 10 + Math.round(D.mod(t * 10, 40)), cy + 22, 2), 'deer', cx - 10 + Math.round(D.mod(t * 10, 40)), cy + 22, { dir: 1, frame: t * 5 }); break;
      case 'joseph':
        if (n === 23) { for (let a = 0; a < 5; a++) for (let i = 0; i < 26; i++) g(cx - 60 + a * 6 + i * 2, cy - 20 + a * 10 + i); break; }
        if (n === 24) { for (let i = 0; i < 40; i++) g(cx + Math.round(Math.sin(i / 40 * Math.PI) * 14), cy - 10 + i); for (let i = 0; i < 40; i++) g(cx, cy - 10 + i); break; }
        if (n === 25) { for (let i = -70; i <= 70; i++) { g(cx + i, cy - 20 + Math.round(Math.sin(i / 20) * 3)); g(cx + i, cy + 30 + Math.round(Math.sin(i / 6 + t * 2) * 2)); } break; }
        if (n === 26) { for (let i = -80; i <= 80; i++) g(cx + i, cy + 30 - Math.round(Math.abs(Math.sin(i / 26)) * 26)); break; }
        for (let j = 0; j < 40; j++) g(cx - 20 + Math.round(Math.sin(j / 9) * 2), cy + 30 - j); for (let b = 0; b < 5; b++) for (let j = 0; j < 30; j++) g(cx - 20 + j * (b % 2 ? 1.6 : 1.1), cy - 4 - b * 6 + j * 0.4); for (let i = -40; i <= 60; i++) g(cx + i, cy + 14); for (let a = 0; a < 16; a++) g(cx - 40 + Math.round(Math.cos(a / 16 * 6.28) * 10), cy + 30 + Math.round(Math.sin(a / 16 * 6.28) * 3)); break;
      case 'benjamin': { const W = D.shapes({ put: (x, y) => G.glow(x, y, [0.86, 0.88, 0.96], 1), glow() {} }); D.creature(D.scaled(W, cx, cy + 22, 2), 'lion', cx, cy + 22, { dir: 1, frame: t * 6 }); break; }
      case 'cave':
        if (n === 30) for (const tx of [cx - 70, cx + 70]) { for (let j = 0; j < 20; j++) g(tx, cy + 26 - j); for (let a = 0; a < 30; a++) g(tx + Math.round(Math.cos(a / 30 * 6.28) * 10), cy + 2 + Math.round(Math.sin(a / 30 * 6.28) * 7)); }
        if (n === 31) for (let i = 0; i < 6; i++) for (let d = 0; d < 9; d++) g(cx - 16 + i * 6 + (d % 3), cy + 12 + (d / 3 | 0));
        if (n === 32) { for (const dx of [-90, -50, 50, 90]) for (let j = 0; j < 12; j++) for (let w = 0; w < 4; w++) g(cx + dx + w, cy + 26 - j); for (let i = 0; i < 12; i++) G.glow(cx - 20 + (i % 6) * 3, cy + 34 - (i / 6 | 0) * 2, [0.92, 0.94, 1], 1); }
        for (let a = 0; a < 40; a++) { const ang = Math.PI * (a / 40); g(cx + Math.round(Math.cos(ang) * 30), cy + 26 - Math.round(Math.sin(ang) * 24)); } for (let i = -60; i <= 60; i++) g(cx + i, cy + 26); break;
    }
    f.light(cx, cy + 10, 120, 0.4, 1);
  }
  D.scene({
    id: 'twelve',
    textArea: 'top',
    // on a phone: Jacob and what he sees over the bed, not the crowd of sons on either side
    focus: Object.fromEntries([...Array(20).keys()].map((i) => [`49:${i + 1}`, 222]).concat([28, 29, 30, 31, 32, 33].map((v) => [`49:${v}`, 222]))),
    verses: {
      '49:1': 'Evening in Jacob’s tent. He calls his sons: gather yourselves, that I may tell you what shall befall you in the last days.',
      '49:2': 'Gather and hear, you sons of Jacob; listen to Israel your father. They stand round the bed.',
      '49:3': 'Reuben, my firstborn, my might, the beginning of my strength, excellent in dignity and power:',
      '49:4': 'unstable as water, you shall not excel, because you went up to your father’s bed.',
      '49:5': 'Simeon and Levi are brothers; instruments of cruelty are in their dwellings.',
      '49:6': 'O my soul, come not into their counsel; in their anger they slew a man, in their self-will they dug down a wall.',
      '49:7': 'Cursed be their anger, for it was fierce; I will divide them in Jacob and scatter them in Israel.',
      '49:8': 'Judah, your brothers shall praise you; your hand shall be on the neck of your enemies; your father’s children shall bow to you.',
      '49:9': 'Judah is a lion’s whelp; from the prey, my son, you have gone up. He couches as a lion: who shall rouse him?',
      '49:10': 'The sceptre shall not depart from Judah, nor a lawgiver from between his feet, until Shiloh come; to him shall the gathering of the people be.',
      '49:11': 'Binding his foal to the vine, his ass’s colt to the choice vine, he washed his garments in wine.',
      '49:12': 'His eyes shall be red with wine, and his teeth white with milk.',
      '49:13': 'Zebulun shall dwell at the haven of the sea, a haven for ships; his border shall be unto Zidon.',
      '49:14': 'Issachar is a strong ass, couching down between two burdens.',
      '49:15': 'He saw that rest was good and the land pleasant, and bowed his shoulder to bear, and became a servant to tribute.',
      '49:16': 'Dan shall judge his people, as one of the tribes of Israel.',
      '49:17': 'Dan shall be a serpent by the way, an adder in the path, that bites the horse’s heels, so that his rider falls backward.',
      '49:18': 'Israel lifts his eyes: I have waited for your salvation, O LORD.',
      '49:19': 'Gad: a troop shall overcome him, but he shall overcome at the last.',
      '49:20': 'Out of Asher his bread shall be fat, and he shall yield royal dainties.',
      '49:21': 'Naphtali is a hind let loose; he gives goodly words.',
      '49:22': 'Joseph is a fruitful bough, a fruitful bough by a well, whose branches run over the wall.',
      '49:23': 'The archers have sorely grieved him, and shot at him, and hated him;',
      '49:24': 'but his bow abode in strength, and his arms were made strong by the hands of the mighty God of Jacob, the shepherd, the stone of Israel;',
      '49:25': 'the God of your father shall help you, and the Almighty bless you with blessings of heaven above, of the deep beneath, of the breasts and the womb.',
      '49:26': 'The blessings of your father have prevailed above my fathers’, to the utmost bound of the everlasting hills; they shall be on the head of Joseph.',
      '49:27': 'Benjamin shall ravin as a wolf: in the morning he shall devour the prey, and at night divide the spoil.',
      '49:28': 'All these are the twelve tribes of Israel; this is what their father spoke to them, blessing each with his own blessing.',
      '49:29': 'He charges them: I am to be gathered to my people; bury me with my fathers in the cave in the field of Ephron the Hittite,',
      '49:30': 'in the cave of the field of Machpelah, before Mamre in Canaan, which Abraham bought for a burying place.',
      '49:31': 'There they buried Abraham and Sarah his wife; there they buried Isaac and Rebekah; and there I buried Leah.',
      '49:32': 'The field and the cave were bought from the children of Heth.',
      '49:33': 'When Jacob has finished charging his sons, he gathers up his feet into the bed, breathes his last, and is gathered to his people. The lamp goes out.',
    },

    setup(k) { return { tent: paintTent(k), mem: {} }; },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur);
      D.daylight(f, s, SKIES, 'tent', 60, 3);
      f.camera(0); f.haze = 0.1; f.wash = 0.7;
      D.overcast(f);
      f.layer(A.tent, 1);
      const P = f.at(1);
      // the lamp at the bed's foot, out at the end (49:33)
      const lamp = s.track('lamp', n === 33 && v > 4 ? 0 : 1, 2);
      if (lamp > 0.02) { D.fire(P.as('lamp'), t, BED[0] + 104, BED[1] - 6, 1, 7, lamp); f.light(BED[0] + 104, BED[1] - 14, 160, 0.7 * lamp, 1); }
      P.ellipse(BED[0] + 102, BED[1] - 4, 5, 2, PAL.terra[2]);
      // whose word is spoken now
      const who = SONS.findIndex(([, , [a, b]]) => n >= a && n <= b);
      const speaking = who >= 0 ? SONS[who][0] : null;
      const at = { jacob: { person: 'jacob', old: true, x: BED[0], dir: 1, scale: 3, y: BED[1] + 2, pose: n === 33 && v > 2 ? 'lie' : 'sit', look: n === 18 ? 'up' : 'ahead', hand: who >= 0 ? [8, -16] : n >= 29 && n <= 32 ? [6, -20] : null, blink: n === 33 } };
      if (n === 33 && v > 2) at.jacob.y = BED[1] - 2;
      SONS.forEach(([key, look], i) => {
        const [x, y] = RING[i], forward = key === speaking || (speaking === 'simeon' && key === 'levi') || (speaking === 'levi' && key === 'simeon');
        at[key] = { person: look, x: Math.round(forward ? (x < 240 ? 150 : 300) : x), dir: x < 240 ? 1 : -1, scale: 3, y: Math.round(forward ? FLOOR + 14 : y), pose: n === 33 && v > 4 ? 'kneel' : forward || (n === 2 && i % 2) ? 'kneel' : 'stand', look: forward || n === 33 ? 'down' : n === 2 ? 'up' : 'ahead', cloth: look === 'joseph' ? undefined : undefined };
      });
      D.drawCast(f, s, A.mem, at, Object.fromEntries(Object.keys(at).map((k) => [k, at[k].x])), { walk: () => ({ pace: 30, max: 2 }), wind: 0 });
      // the emblem of the one being blessed
      const name = n === 18 ? null : speaking || (n >= 29 && n <= 32 ? 'cave' : null);
      A.em = s.track('em', name ? 1 : 0, 1.2);
      if (name) emblem(f, f.at(1, { reveal: s.p(s.cur, 1.5), shadow: false }), name, t, n);
      if (n === 18) f.light(240, 60, 200, 0.6, 1);
      if (n === 28) for (let i = 0; i < 12; i++) P.glow(80 + i * 29, 90, [1, 0.88, 0.5], 1);
      A.n = n; A.lamp = lamp;
    },

    post(f, s, A) {
      const t = s.now;
      if (A.n === 18) D.shaft(f, t, 190, 210, 0.7, { spread: 40, lean: 30, color: 0xfff6dc });
    },
  });
})(globalThis.Diorama);
