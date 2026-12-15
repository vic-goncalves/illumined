// Genesis 46. Israel sets out with all he has and comes to Beersheba, and offers sacrifices; in the
// visions of the night God calls, Jacob, Jacob: fear not to go down into Egypt; I will go down with you,
// and bring you up again, and Joseph's hand shall close your eyes. His sons carry him in Pharaoh's
// wagons, and the whole house goes down: the seventy are named, family by family, as they pass along
// the road. Judah goes ahead to Goshen; Joseph harnesses his chariot and goes up to meet his father,
// falls on his neck and weeps a good while. Now let me die, since I have seen your face.
// Its own: a procession that is a list. Each verse, the family it names walks past along the desert road
// toward Egypt; then the green of Goshen, and a chariot coming fast.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 4 ? 'beersheba' : n <= 27 ? 'road' : 'goshen');

  const SKIES = {
    night: { cols: [0x070a1e, 0x0e1434, 0x182048, 0x222c56, 0x2c3660], amb: [0.48, 0.48, 0.64] },
    road: { cols: [0x7aa4d4, 0xaac4dc, 0xe8e2d0, 0xf8ead0, 0xfff4e2], amb: [1.08, 1.04, 0.96] },
    goshen: { cols: [0x6a9cd8, 0x98bce0, 0xd8e6e0, 0xeef0e0, 0xf8f8ec], amb: [1.08, 1.08, 1.0] },
  };
  const skyName = (n) => (n <= 4 ? 'night' : n <= 27 ? 'road' : 'goshen');

  // ================================================================ Beersheba by night (46:1-4)
  function beersheba(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    D.drawStars(f, t, A.stars, 1);
    D.moon(f, 420, 30, 0.3, 6);
    f.layer(A.bsLand, 1, { x: -40, y: 0 });
    const P = f.at(1);
    // the altar and its fire (46:1)
    for (let i = 0; i < 12; i++) { const row = Math.floor(i / 5), x = 280 + (i % 5) * 9 + row * 4, y = 238 - row * 7; P.ellipse(x, y, 5, 4, (xx, yy) => (yy < y - 1 ? PAL.stone[1] : PAL.stone[2])); }
    D.fire(P.as('altar fire'), t, 298, 220, 8, 16, n === 1 ? 1 : 0.6); f.light(298, 214, 120, 0.6, 1);
    // God speaks in the visions of the night (46:2-4)
    A.voice = s.track('voice', n >= 2 ? 1 : 0, 2.5);
    if (A.voice > 0.01) f.light(200, 120, 200, A.voice * 0.6, 1);
    D.person(D.scaled(P, 200, 246, 3), 200, 246, { who: 'jacob', old: true, dir: 1, pose: n === 1 ? 'stand' : 'kneel', look: n >= 2 ? 'up' : 'ahead', hand: n === 1 ? [8, -14] : n === 2 ? [6, -20] : n === 4 ? [3, -16] : null });
    for (let i = 0; i < 4; i++) D.creature(D.scaled(P, 380 + i * 24, 230 + (i % 2) * 6, 2), 'ox', 380 + i * 24, 230 + (i % 2) * 6, { dir: -1, pose: 'graze' });
    A.where = 'beersheba';
  }

  // ================================================================ the road down (46:5-27)
  // the families as they are named: [how many grown, how many children, cloth colours]
  const FAMILIES = {
    5: [6, 4], 6: [4, 0], 7: [8, 6], 8: [5, 0], 9: [1, 4], 10: [1, 6], 11: [1, 3], 12: [1, 5], 13: [1, 4], 14: [1, 3], 15: [2, 2],
    16: [1, 7], 17: [1, 5], 18: [2, 0], 19: [2, 0], 20: [0, 2], 21: [1, 10], 22: [3, 0], 23: [1, 1], 24: [1, 4], 25: [2, 0], 26: [10, 10], 27: [10, 10],
  };
  const CL = [0xd8a088, 0x9ab0c8, 0xc8b870, 0xa8c890, 0xe0c0a0, 0xb8a0c8, 0xe8a8b8, 0xf0e4c8, 0x88b0a8, 0xd0c098, 0xa0b8d8, 0xc89878];
  const LOOKS = ['son', 'jabal', 'jubal', 'cainan', 'son2', 'enos', 'mahalaleel', 'jared', 'shem', 'japheth'];
  function road(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 380, 28, { r: 11, halo: 70 });
    f.layer(A.roadLand, 1, { x: -40, y: 0 });
    const P = f.at(1);
    // the wagons with Jacob and the little ones (46:5), the cattle (46:6)
    if (n === 5) { const u = clamp(v / 10, 0, 1); for (let i = 0; i < 2; i++) { const x = Math.round(-40 + u * 300 + i * 90); A.wagon(P, x, 236, t); } D.person(D.scaled(P, Math.round(-40 + u * 300 + 90), 222, 2), Math.round(-40 + u * 300 + 90), 222, { who: 'jacob', old: true, figure: 'jacob', pose: 'sit', dir: 1 }); }
    if (n === 6) for (let i = 0; i < 12; i++) { const x = Math.round(-40 + clamp(v / 10, 0, 1) * 320 + (i % 6) * 22), y = 232 + (i >> 1) % 3 * 6; D.creature(D.scaled(P, x, y, 2), i % 3 ? 'sheep' : 'ox', x, y, { dir: 1, frame: t * 4 + i }); }
    // the family named in this verse, walking past toward Egypt
    const fam = FAMILIES[n] || [1, 2];
    if (n !== 5 && n !== 6) {
      const total = fam[0] + fam[1], width = fam[0] * 26 + fam[1] * 18, u = clamp(v / 6, 0, 1);
      const base = Math.round(-width - 20 + u * (240 - width / 2 + width + 20));
      for (let i = 0; i < total; i++) {
        const adult = i < fam[0], x = base + (adult ? i * 26 : fam[0] * 26 + (i - fam[0]) * 18), y = 242 + (i % 3) * 7;
        if (x < -30 || x > 510) continue;
        if (adult) D.person(D.scaled(P, x, y, 2), x, y, { who: LOOKS[(i + n) % LOOKS.length], figure: x < 12 || x > 468 ? 'crowd' : 'family', dir: 1, pose: u < 1 ? 'walk' : 'stand', frame: t * 3 + i, hold: i === 0 ? 'staff' : undefined });
        else D.child(P, x, y, { scale: 2, figure: x < 12 || x > 468 ? 'crowd' : 'family', cloth: CL[(i + n * 3) % CL.length], dir: 1, t, seed: i + n });
      }
      // the sum of them (46:26-27): seventy, as small lights along the road
      if (n >= 26) for (let i = 0; i < (n === 27 ? 70 : 66); i++) P.glow(20 + (i % 35) * 13, 200 + (i / 35 | 0) * 6, [1, 0.88, 0.5], 1);
    }
    A.where = 'road';
  }

  // ================================================================ Goshen (46:28-34)
  function goshen(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 380, 28, { r: 11, halo: 70 });
    f.layer(A.goLand, 1, { x: -40, y: 0 });
    D.place(f, A.palms[0], 40, 172); D.place(f, A.palms[1], 250, 168); D.place(f, A.palms[2], 450, 174);
    const P = f.at(1);
    // Joseph's chariot coming fast (46:29)
    const cx = n === 29 ? Math.round(520 - clamp(v / 4, 0, 1) * 220) : 300;
    if (n >= 29) { A.chariot(P, cx + 40, 236, t, -1); }
    const at = {};
    at.jacob = { person: 'jacob', old: true, x: 160, dir: 1, scale: 3, y: 244, hand: n === 30 ? [6, -20] : null, look: n === 30 ? 'up' : 'ahead', smile: n >= 30 };
    if (n === 28) at.judah = { person: 'jabal', x: 380, dir: 1, scale: 3, y: 238, hold: 'staff' };
    if (n >= 29) at.joseph = { person: 'joseph', x: n === 29 && v < 4 ? Math.min(cx, 440) : 186, dir: -1, scale: 3, y: 246, hand: n === 29 ? [9, -16] : n >= 31 ? [8, -14] : null, look: n === 29 ? 'ahead' : 'ahead' };
    if (n >= 31) ['son', 'jubal', 'cainan', 'son2'].forEach((who, i) => { at[`b${i}`] = { person: who, x: 60 + i * 24, dir: 1, scale: 3, y: 240 + (i % 2) * 8, hand: (n === 34 && i === 1) || (n === 33 && i === 2) ? [6, -16] : null, look: n === 33 ? 'up' : 'ahead', hold: i % 2 ? 'staff' : undefined }; });
    D.drawCast(f, s, A.goMem, at, { jacob: 160, judah: 380, joseph: 520, b0: 60, b1: 84, b2: 108, b3: 132 }, { walk: (k) => (k === 'joseph' && n === 29 ? { pace: 90, max: 2 } : { pace: 40, max: 3 }), wind: 0.5 });
    // the flocks they have brought (46:32)
    if (n >= 32) for (let i = 0; i < 10; i++) D.creature(D.scaled(P, 320 + (i % 5) * 28, 214 + (i >> 1) % 3 * 6, 2), 'sheep', 320 + (i % 5) * 28, 214 + (i >> 1) % 3 * 6, { dir: -1, pose: 'graze' });
    A.embrace = s.track('embrace', n === 29 || n === 30 ? 1 : 0, 2);
    if (A.embrace > 0.01) f.light(172, 200, 90, A.embrace * 0.5, 1);
    A.where = 'goshen';
  }

  D.scene({
    id: 'goshen',
    textArea: 'top',
    verses: {
      '46:1': 'Night at Beersheba. Israel sets out with all he has, and offers sacrifices to the God of his father Isaac.',
      '46:2': 'God speaks to Israel in the visions of the night: Jacob, Jacob. Here I am.',
      '46:3': 'I am God, the God of your father: fear not to go down into Egypt, for there I will make of you a great nation.',
      '46:4': 'I will go down with you, and surely bring you up again; and Joseph shall put his hand on your eyes.',
      '46:5': 'Morning on the road. His sons carry Jacob, their little ones and their wives in the wagons Pharaoh sent.',
      '46:6': 'They take their cattle and their goods from Canaan, and come into Egypt, Jacob and all his seed.',
      '46:7': 'His sons and grandsons, his daughters and granddaughters: all his seed he brings into Egypt.',
      '46:8': 'These are the names of the children of Israel who came into Egypt: Jacob and his sons. Reuben, the firstborn.',
      '46:9': 'The sons of Reuben: Hanoch, Phallu, Hezron and Carmi.',
      '46:10': 'The sons of Simeon: Jemuel, Jamin, Ohad, Jachin, Zohar, and Shaul.',
      '46:11': 'The sons of Levi: Gershon, Kohath and Merari.',
      '46:12': 'The sons of Judah: Shelah, Pharez and Zerah; Er and Onan died in Canaan. And Pharez’s sons, Hezron and Hamul.',
      '46:13': 'The sons of Issachar: Tola, Phuvah, Job and Shimron.',
      '46:14': 'The sons of Zebulun: Sered, Elon and Jahleel.',
      '46:15': 'These are the sons of Leah, with her daughter Dinah: thirty-three souls.',
      '46:16': 'The sons of Gad: Ziphion, Haggi, Shuni, Ezbon, Eri, Arodi and Areli.',
      '46:17': 'The sons of Asher: Jimnah, Ishuah, Isui, Beriah, and Serah their sister; and Beriah’s sons.',
      '46:18': 'These are the sons of Zilpah: sixteen souls.',
      '46:19': 'The sons of Rachel, Jacob’s wife: Joseph and Benjamin.',
      '46:20': 'To Joseph in Egypt were born Manasseh and Ephraim, by Asenath.',
      '46:21': 'The sons of Benjamin: Belah, Becher, Ashbel, Gera, Naaman, Ehi, Rosh, Muppim, Huppim and Ard.',
      '46:22': 'These are the sons of Rachel: fourteen souls.',
      '46:23': 'The son of Dan: Hushim.',
      '46:24': 'The sons of Naphtali: Jahzeel, Guni, Jezer and Shillem.',
      '46:25': 'These are the sons of Bilhah: seven souls.',
      '46:26': 'All the souls who came with Jacob into Egypt, of his own body, besides his sons’ wives: sixty-six.',
      '46:27': 'With Joseph’s two sons born in Egypt, all the house of Jacob that came into Egypt: seventy.',
      '46:28': 'The green land of Goshen. He sends Judah ahead to Joseph, to show the way; they come into Goshen.',
      '46:29': 'Joseph makes ready his chariot and goes up to meet Israel his father; he falls on his neck and weeps a good while.',
      '46:30': 'Israel says to Joseph: now let me die, since I have seen your face, that you are still alive.',
      '46:31': 'Joseph says to his brothers and his father’s house: I will go up and tell Pharaoh, my brothers are come;',
      '46:32': 'the men are shepherds, keepers of cattle, and they have brought their flocks and herds and all they have.',
      '46:33': 'When Pharaoh calls you and asks, what is your occupation?',
      '46:34': 'say: your servants have kept cattle from our youth; so you may dwell in Goshen, for every shepherd is an abomination to the Egyptians.',
    },

    setup(k) {
      const bsLand = k.layer(560, 270);
      D.paintRange(bsLand, { ridge: (x) => 150 + Math.sin(x / 60) * 6, cols: [0x4a4a68, 0x3c3c58, 0x30304a, 0x26263c], foot: 0x30304a, grain: 30, seed: 751 });
      D.paintLand(bsLand, { top: 0, line: 180, seed: 752, cols: [0x6a5a5a, 0x5a4c4c, 0x4c4040, 0x3e3434], marks: [['stone', 8, [0x8a7c78, 0x5a4e4c, 0x3a3030]]] });
      const roadLand = k.layer(560, 270);
      D.paintRange(roadLand, { ridge: (x) => 130 + Math.sin(x / 80) * 8, cols: [0xd8c0a0, 0xc4aa88, 0xb09474, 0x9a7e62], foot: 0xe8d4b8, grain: 30, seed: 753 });
      D.paintLand(roadLand, { top: 0, line: 150, seed: 754, cols: [0xe8d0a8, 0xd8bc90, 0xc8a478, 0xb48c60, 0x9c744c], marks: [['stone', 8, [0xf4e8d0, 0xc8ac8c, 0x8a7058]]], over: (x, y) => D.trail(x, y, 246, 16, [0xf0dcb8, 0xe4cca4], 755) });
      const goLand = k.layer(560, 270);
      D.paintLand(goLand, { top: 0, line: 140, seed: 756, cols: [0xb8cc88, 0x98b46c, 0x7c9c58, 0x648848, 0x4e703a], marks: [['grass', 30, [0xb8d080, 0x84a85a, 0x4e703a]]], over: (x, y) => (Math.abs(y - 170 - Math.sin(x / 50) * 4) < 2 ? 0x6a9ab0 : null) });
      const palms = [0, 1, 2].map((i) => D.paintPlant(k, 'date', 757 + i, 0.8 + h2(i, 1) * 0.4));
      return { bsLand, roadLand, goLand, palms, stars: D.makeStars(240, 480, 140), goMem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyName(n), where === 'beersheba' ? 150 : 140, 3);
      f.haze = 0.09; f.wash = 0.65;
      A.wagon = A.wagon || ((P, x, y, tt) => { const W = D.scaled(P.as('wagons'), x, y, 2); D.creature(D.scaled(P, x + 30, y, 2), 'ox', x + 30, y, { dir: 1, frame: tt * 3 }); for (let dx = -10; dx <= 6; dx++) for (let dy = -10; dy <= -6; dy++) W.put(x + dx, y + dy, dy === -10 ? 0xc49a6a : 0x8a6440); for (let a = 0; a < 16; a++) W.put(x - 2 + Math.round(Math.cos(a / 16 * 6.28) * 4), y - 4 + Math.round(Math.sin(a / 16 * 6.28) * 4), 0x5a3a24); W.line(x + 6, y - 7, x + 13, y - 6, 0x6a4a30, 1); });
      A.chariot = A.chariot || ((P, x, y, tt, dir) => { const H = D.scaled(P.as('chariot'), x, y, 2); for (let h = 0; h < 2; h++) { const hx = x + dir * (10 + h * 3), g = Math.floor(tt * 6) % 2; for (let dx = 0; dx < 10; dx++) for (let dy = 0; dy < 4; dy++) H.put(hx + dir * dx, y - 8 + dy - h, h ? 0x6a4430 : 0x8a5a3a); for (let j = 0; j < 4; j++) { H.put(hx + dir * (1 + (g ? j % 2 : 0)), y - 4 + j - h, 0x4a3020); H.put(hx + dir * (8 - (g ? 0 : j % 2)), y - 4 + j - h, 0x4a3020); } for (let j = 0; j < 5; j++) H.put(hx + dir * (10 + (j >> 1)), y - 9 - j - h, h ? 0x6a4430 : 0x8a5a3a); } for (let dx = -6; dx <= 4; dx++) for (let dy = -8; dy <= -2; dy++) if (dy === -8 || dx === -6 || dy === -2) H.put(x + dir * dx, y + dy, 0xd8a840); for (let a = 0; a < 12; a++) H.put(x - dir * 2 + Math.round(Math.cos(a / 12 * 6.28) * 4), y - 1 + Math.round(Math.sin(a / 12 * 6.28) * 4), 0x7a5030); });
      if (where === 'beersheba') beersheba(f, s, A, t, v, n); else if (where === 'road') road(f, s, A, t, v, n); else goshen(f, s, A, t, v, n);
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'road') D.particles(t, 0.15, 3, (i, age, k) => f.blend((h2(i, 1) * 480 + age * 10) % 480, 250 - age * 6, PAL.sand[0], 0.3 * (1 - k)));
      if (A.where === 'beersheba' && A.voice > 0.01) D.shaft(f, t, 200, 246, A.voice * 0.7, { spread: 36, lean: 40, color: 0xfff6dc });
    },
  });
})(globalThis.Diorama);
