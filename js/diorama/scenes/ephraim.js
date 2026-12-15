// Genesis 48. Joseph hears his father is sick and comes with Manasseh and Ephraim. Israel gathers his
// strength and sits up on the bed: God Almighty appeared to me at Luz and blessed me; your two sons
// shall be mine, as Reuben and Simeon. He remembers Rachel, dying on the road to Ephrath. His eyes are dim;
// he draws the boys close and kisses them: I had not thought to see your face, and God has shown me your
// children too. Joseph sets Manasseh at his right hand and Ephraim at his left; Israel crosses his arms,
// laying his right hand on the younger, and blesses them. Not so, my father. I know it, my son, I know:
// the younger shall be greater. God make you as Ephraim and Manasseh.
// Its own: crossed arms. Close in by the bed, an old man's two arms crossing in front of him to rest on
// two heads; what he remembers comes up faintly in light on the tent cloth behind.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const SKIES = { morning: { cols: [0x8ab0d8, 0xb4cce0, 0xe8e8dc, 0xf8f0dc, 0xfff8e8], amb: [0.92, 0.88, 0.84] } };
  const FLOOR = 240, JACOB = [190, 212];

  function paintRoom(k) {
    const L = k.layer(480, 270);
    const HAIR = [0x3a2c2c, 0x523e38, 0x624c42, 0x9a7454];
    for (let x = 0; x < 480; x++) for (let y = 0; y < 270; y++) {
      const roof = 44 + Math.sin(x / 140) * 6;
      let c = y < roof ? (Math.floor((roof - y) / 12) % 3 === 2 ? HAIR[3] : HAIR[1]) : y < FLOOR ? ((Math.floor(x / 48) % 2) ? HAIR[2] : 0x6a5448) : (x + y) % 7 === 0 ? 0x5a4436 : 0x6a5040;
      if (y >= FLOOR && x > 60 && x < 420 && y > FLOOR + 6) c = (Math.floor((y - FLOOR) / 5) % 3 === 1) ? 0xd8c09a : 0x8a2e28; // a rug
      if (x > 420 && y > 90 && y < FLOOR) continue; // the open side, onto the morning
      L.put(x, y, c);
    }
    // the bed along the back
    L.rect(60, 208, 210, 10, (x, y) => (y === 208 ? 0xf0e4cc : 0xe0d4bc)); L.rect(60, 218, 210, 6, PAL.wood[2]);
    L.rect(52, 170, 12, 56, PAL.wood[2]);
    return L;
  }
  // what Israel speaks of, faint on the tent cloth: the stair at Luz (48:3-4), Rachel's pillar (48:7)
  function memory(P, which, k) {
    const G = P.as('vision');
    if (which === 'luz') for (let i = 0; i < 26; i++) { const x = 300 + i * 3, y = 190 - i * 4; for (let w = -8; w <= 8; w++) G.glow(x + w, y, [1, 0.94, 0.72], 1); }
    if (which === 'pillar') { for (let y = 120; y < 170; y++) for (let x = 330; x < 344; x++) G.glow(x, y, [0.9, 0.9, 1], 1); for (let x = 300; x < 374; x++) G.glow(x, 170 + Math.round(Math.sin(x / 10)), [0.9, 0.9, 1], 1); }
  }
  // Israel's two arms, crossed, a hand on each head (48:14)
  function crossedArms(P, t) {
    const S = D.scaled(P.as('jacob'), JACOB[0], JACOB[1], 4), sx = JACOB[0], sy = JACOB[1];
    const skin = D.PEOPLE.jacob.skin;
    // in the sitting figure the shoulders are about 9 rows above the feet row at 1x
    const back = [sx - 1, sy - 11], front = [sx + 1, sy - 7], near = [sx + 14, sy - 6], far = [sx + 22, sy - 9];
    S.line(back[0], back[1], near[0], near[1], skin[1], 1);
    S.line(front[0], front[1], far[0], far[1], skin[0], 1);
    S.put(far[0], far[1], skin[0]); S.put(near[0], near[1], skin[0]);
  }
  D.scene({
    id: 'ephraim',
    textArea: 'top',
    verses: {
      '48:1': 'Someone tells Joseph: your father is sick. He takes his two sons, Manasseh and Ephraim, and goes to him.',
      '48:2': 'Jacob is told: your son Joseph is coming. Israel gathers his strength and sits up on the bed.',
      '48:3': 'God Almighty appeared to me at Luz in Canaan and blessed me: the stair of light is faint on the tent cloth.',
      '48:4': 'He said: I will make you fruitful and a multitude of peoples, and give this land to your seed after you forever.',
      '48:5': 'Now your two sons born in Egypt before I came are mine; Ephraim and Manasseh shall be mine, as Reuben and Simeon.',
      '48:6': 'The children you have after them shall be yours, called after their brothers’ names in their inheritance.',
      '48:7': 'As for me, when I came from Padan, Rachel died beside me on the way to Ephrath, and I buried her there by the road.',
      '48:8': 'Israel peers at Joseph’s sons: who are these?',
      '48:9': 'They are my sons, whom God has given me here. Bring them to me, that I may bless them.',
      '48:10': 'Israel’s eyes are dim with age; Joseph brings them near, and he kisses them and embraces them.',
      '48:11': 'I had not thought to see your face; and see, God has shown me your children too.',
      '48:12': 'Joseph takes them from between his knees and bows with his face to the earth.',
      '48:13': 'He sets them before him: Ephraim at Israel’s left hand, Manasseh at his right.',
      '48:14': 'Israel stretches out his hands and crosses them: his right on Ephraim, the younger; his left on Manasseh, the firstborn.',
      '48:15': 'He blesses Joseph: the God before whom my fathers walked, the God who fed me all my life to this day,',
      '48:16': 'the Angel who redeemed me from all evil, bless the lads; let my name be named on them, and let them grow into a multitude.',
      '48:17': 'Joseph sees the right hand on Ephraim’s head and is displeased; he takes his father’s hand to move it.',
      '48:18': 'Not so, my father: this is the firstborn; put your right hand on his head.',
      '48:19': 'His father refuses: I know it, my son, I know it. He too shall be great, but his younger brother greater.',
      '48:20': 'He blesses them that day: in you Israel shall bless, saying, God make you as Ephraim and as Manasseh.',
      '48:21': 'Israel says to Joseph: I am dying; but God will be with you and bring you back to the land of your fathers.',
      '48:22': 'To you I give one portion above your brothers, which I took from the Amorite with my sword and bow.',
    },

    setup(k) { return { room: paintRoom(k), mem: {} }; },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur);
      D.daylight(f, s, SKIES, 'morning', 90, 3);
      f.camera(0); f.haze = 0.09; f.wash = 0.65;
      D.shine(f, 460, 120, { r: 10, halo: 50 });
      f.layer(A.room, 1);
      const P = f.at(1);
      f.ambient = f.ambient.map((c) => c * 0.82);
      f.light(440, 180, 200, 0.6, 1);
      // memories on the tent cloth
      const luz = s.track('luz', n === 3 || n === 4 ? 1 : 0, 2), pil = s.track('pillarMem', n === 7 ? 1 : 0, 2);
      if (luz > 0.01) memory(f.at(1, { reveal: luz * 0.8, shadow: false }), 'luz', luz);
      if (pil > 0.01) memory(f.at(1, { reveal: pil * 0.8, shadow: false }), 'pillar', pil);
      const at = {};
      at.jacob = { person: 'jacob', old: true, x: JACOB[0], dir: 1, scale: 4, y: JACOB[1], pose: n === 1 ? 'lie' : 'sit', look: n === 8 ? 'ahead' : n === 15 ? 'up' : n === 16 ? 'down' : n === 10 ? 'down' : 'ahead', blink: n === 8 || (t % 4) < 0.15, hand: n === 3 ? [5, -22] : n === 5 ? [9, -12] : n === 6 ? [7, -18] : n === 9 ? [8, -16] : n === 11 ? [7, -14] : n === 19 ? [6, -18] : n === 21 || n === 22 ? [9, -14] : null };
      if (n === 1) at.jacob.y = JACOB[1] - 26;
      if (n >= 2) at.joseph = { person: 'joseph', x: n === 12 ? 330 : n >= 13 ? 350 : 360, dir: -1, scale: 3, y: FLOOR + 14, pose: n === 12 ? 'kneel' : 'stand', hand: n === 17 ? [9, -14] : n === 18 ? [7, -20] : n === 9 ? [8, -12] : null, look: n === 18 ? 'up' : n === 12 ? 'down' : 'ahead' };
      const boys = n >= 2;
      if (boys) {
        const close = n >= 10;
        at.ephraim = { person: 'son2', cloth: [0xf4f0e4, 0xdcd4c0, 0xaca28a], x: close ? 246 : 400, dir: -1, scale: 3, y: FLOOR + 10, pose: n >= 13 ? 'kneel' : 'stand', look: n >= 13 ? 'down' : 'ahead' };
        at.manasseh = { person: 'son', cloth: [0xf4f0e4, 0xdcd4c0, 0xc8a040], x: close ? 280 : 430, dir: -1, scale: 3, y: FLOOR + 16, pose: 'stand', look: n >= 13 ? 'down' : 'ahead' };
      }
      D.drawCast(f, s, A.mem, at, { jacob: JACOB[0], joseph: 470, ephraim: 400, manasseh: 430 }, { walk: () => ({ pace: 40, max: 3 }), wind: 0 });
      // the crossed hands (48:14-20)
      if (n >= 14 && n <= 20) crossedArms(P, t);
      A.bless = s.track('bless', n === 14 || n === 20 ? 1 : n === 15 ? 0.7 : n === 16 ? 1.4 : 0, 2.5);
      if (A.bless > 0.01) f.light(250, 180, 120, A.bless * 0.6, 1);
      // the bow and sword of the portion (48:22)
      if (n === 22) { const B = P.as('bow'); for (let i = 0; i < 24; i++) B.put(110 + Math.round(Math.sin(i / 24 * Math.PI) * 8), 170 + i, PAL.wood[1]); B.line(110, 170, 110, 194, PAL.cream, 1); B.line(130, 172, 130, 200, PAL.stone[1], 1); }
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now;
      for (let i = 0; i < 30; i++) { const x = 300 + D.mod(h2(i, 1) * 180 + t * 3, 180), y = 110 + h2(i, 3) * 120 + Math.sin(t * 0.6 + i) * 6; if (Math.sin(t * 1.2 + i * 1.7) > 0.2) f.add(x, y, 0.3, 0.26, 0.14); }
      if (A.bless > 0.01) D.shaft(f, t, 250, 240, A.bless * 0.6, { spread: 40, lean: 120, color: 0xffeccc });
    },
  });
})(globalThis.Diorama);
