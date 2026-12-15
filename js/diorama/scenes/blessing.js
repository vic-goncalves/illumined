// Genesis 27:1-28:9. Inside Isaac's tent, old and blind. A woven curtain hangs across it: on his side
// it is dim, one lamp burning; on Rebekah's side the hearth and the bright doorway to the field. She
// listens at the curtain as he sends Esau to hunt; she dresses Jacob in Esau's clothes and kid skins,
// and from her side we watch him kneel to his father, the hands felt and the blessing given. Esau
// comes in from the field too late, and cries out; that evening he stands in the door, hating. In the
// morning Isaac blesses Jacob again and sends him off to Haran, and Esau goes his own way to Ishmael.
// Its own: a room cut in two. A curtain down the middle of the frame, the deceived on one side and the
// one who planned it on the other; dim lamplight against a door full of hot field light.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  // 27:1 -> 1 ... 27:46 -> 46, 28:1 -> 101 ...
  const vn = (ref) => { const [c, v] = ref.split(':').map(Number); return c === 27 ? v : 100 + v; };

  const SKIES = {
    day: { cols: [0x80a8d0, 0xb0c8dc, 0xece4cc, 0xfaecc8, 0xfff4dc], amb: [1.06, 1.0, 0.92] },
    after: { cols: [0x6a90c4, 0xa4b4c8, 0xeacca4, 0xf8d8a4, 0xfce4bc], amb: [1.04, 0.94, 0.84] },
    evening: { cols: [0x3a4482, 0x7a5a84, 0xcc7068, 0xec8c54, 0xf8a860], amb: [0.9, 0.74, 0.66] },
    morning: { cols: [0x8aaed4, 0xb8cede, 0xe8e4d4, 0xf8eed4, 0xfff6e4], amb: [1.0, 0.98, 0.94] },
  };
  const skyName = (n) => (n <= 29 ? 'day' : n <= 40 ? 'after' : n <= 46 ? 'evening' : 'morning');

  const FLOOR = 246, BED = [70, 214], CURTAIN = 300, HEARTH = 452, DOOR = [596, 684], LAMP = 46;
  const roofY = (x) => 54 + Math.sin(x / 120) * 6 + Math.abs(Math.sin((x - 20) / 220 * Math.PI)) * 10;
  function paintTent(k) {
    const L = k.layer(760, 270);
    const HAIR = [0x3a2c2c, 0x523e38, 0x624c42, 0x9a7454];
    for (let x = 0; x < 760; x++) {
      const roof = roofY(x);
      for (let y = 0; y < 270; y++) {
        const inDoor = x > DOOR[0] && x < DOOR[1] && y > roof + 40 && y < FLOOR;
        if (inDoor) continue;
        let c;
        if (y < roof) {
          // the roof from beneath, sagging in strips
          const band = Math.floor((roof - y) / 12);
          c = band % 3 === 2 ? HAIR[3] : (x * 3 + y * 5) % 13 === 0 ? HAIR[0] : HAIR[1];
        } else if (y < FLOOR) {
          // the back wall: woven panels hanging straight, lighter where the stripes run
          const panel = Math.floor(x / 44), u = x % 44;
          c = u < 1 ? HAIR[0] : (Math.floor((y - roof) / 30) + panel) % 4 === 0 && (y - roof) % 30 < 3 ? HAIR[3] : (x + y * 2) % 9 === 0 ? HAIR[0] : panel % 2 ? HAIR[1] : HAIR[2];
          if (y < roof + 4) c = 0x8a6a50; // the ridge rope
        } else {
          const z = (y - FLOOR) / 24;
          c = vnoise(x / 9, y / 3, 331) > 0.62 ? 0x5a4434 : bayer(x, y) < 0.3 ? 0x4a382c : 0x524032;
          if (y < FLOOR + 2) c = 0x3a2c24;
          // rugs: Isaac's under his bed, Rebekah's by the hearth
          if (x > 40 - z * 20 && x < 260 + z * 10 && y > FLOOR + 4) c = (Math.floor((y - FLOOR) / 6) % 3 === 1) ? 0xd8c09a : (Math.abs(D.mod(x, 20) - 10) + Math.abs(D.mod(y, 6) - 3) * 3 < 6 ? 0xe8d4a8 : 0x8a2e28);
          if (x > 360 - z * 10 && x < 560 && y > FLOOR + 8 && y < 266) c = (x + y) % 6 < 2 ? 0x2e4a6a : 0x3a5a7a;
        }
        L.put(x, y, c);
      }
    }
    // the poles
    for (const px of [10, 296, 590, 690]) L.rect(px - 2, roofY(px) - 2, 5, FLOOR - roofY(px) + 4, (x) => (x === px - 2 ? 0x8a6a50 : x === px + 2 ? 0x3a2c26 : 0x6a5040));
    // Isaac's bed: a low frame with fleeces
    L.rect(BED[0], BED[1], 130, 10, (x, y) => (y === BED[1] ? 0xf0e4cc : (x + y) % 5 === 0 ? 0xd8c8a8 : 0xe8dcc0));
    L.rect(BED[0], BED[1] + 10, 130, 5, PAL.wood[2]);
    for (const x of [BED[0] + 2, BED[0] + 124]) L.rect(x, BED[1] + 14, 4, FLOOR - BED[1] - 12, PAL.wood[3]);
    // Rebekah's side: a shelf of jars and a hanging water skin, a quern
    for (let i = 0; i < 4; i++) { const cx = 370 + i * 14; L.ellipse(cx, 160, 5, 9, i % 2 ? 0xb06a44 : 0xc88054); L.rect(cx - 2, 149, 4, 3, 0x8e4c34); }
    L.rect(360, 170, 64, 3, PAL.wood[2]);
    L.ellipse(520, 150, 9, 12, 0x6a4632); L.ellipse(518, 148, 5, 7, 0x8a5c40);
    // outside the door: the field, bright
    const field = k.layer(120, 220);
    D.paintLand(field, { top: 60, line: 176, bottom: 280, seed: 332, cols: [0xf0dcb0, 0xe4c898, 0xd8b480, 0xc8a06c], marks: [['grass', 16, [0xe8d090, 0xb8a060, 0x7c6c40]]] });
    return { L, field };
  }
  // the woven curtain across the tent, hanging from the ridge, stirring
  function drawCurtain(f, t, lift) {
    const P = f.at(1);
    for (let y = roofY(CURTAIN) - 2; y < FLOOR + 2; y++) {
      const sway = Math.round(Math.sin(t * 0.8 + y / 30) * (y - 60) / 120);
      for (let dx = -12; dx <= 12; dx++) {
        if (y > 120 && dx > 12 - lift * 20) continue; // held aside at its foot
        const band = Math.floor((y - 50) / 14) % 4, d = Math.abs(D.mod(dx + 12, 12) - 6) + Math.abs(D.mod(y, 14) - 7) * 0.8;
        P.put(CURTAIN + dx + sway, y, dx === -12 ? 0x5a2a24 : dx === 12 ? 0xe8c8a0 : band === 1 ? (d < 4 ? 0xf0e0c0 : 0x9a3a2e) : band === 3 ? 0x2e3e5a : d < 3 ? 0xf0e0c0 : 0xb44a38);
      }
    }
  }
  const START = { isaac: 120, esau: 680, rebekah: 420, jacob: 470 };
  function cast(n, v) {
    const at = {};
    const shake = n === 33 ? Math.round(Math.sin(v * 40)) : 0;
    const is = { person: 'isaacman', old: true, x: 118 + shake, dir: 1, pose: 'sit', scale: 3, y: BED[1] + 2, blink: true, look: 'ahead' };
    if (n === 1 || n === 2) is.hand = [6, -14];
    if (n === 3 || n === 4) is.hand = [8, -16];
    if (n === 21) is.hand = [8, -12];
    if (n === 22 || n === 23) is.hand = [10, -8];
    if (n === 25) is.hand = [5, -14];
    if (n >= 27 && n <= 29) is.hand = [9, -22];
    if (n === 32) is.hand = [7, -14];
    if (n === 33) is.hand = [6, -18];
    if (n === 37 || n === 39 || n === 40) is.hand = [9, -14];
    if (n === 46) is.look = 'down';
    if (n >= 101 && n <= 104) is.hand = n === 102 ? [9, -18] : [10, -20];
    at.isaac = is;
    // Esau: sent to hunt (27:1-5), back too late (27:30-40), in the door hating (27:41), leaving (28:6-9)
    if (n <= 5) at.esau = { person: 'esau', x: n === 5 ? 700 : 178, dir: n === 5 ? 1 : -1, pose: n <= 4 ? 'kneel' : 'stand', scale: 3, y: FLOOR + 6, look: n === 1 ? 'up' : 'ahead', hold: n === 5 ? 'staff' : undefined };
    if (n >= 30 && n <= 41) {
      const e = { person: 'esau', x: n === 30 ? 560 : n === 41 ? 640 : 178, dir: n === 41 ? 1 : -1, pose: n >= 31 && n <= 40 ? 'kneel' : 'stand', scale: 3, y: FLOOR + 6 };
      if (n === 31) e.hand = [8, -12];
      if (n === 34 || n === 36) Object.assign(e, { look: 'up', hand: [6, -22] });
      if (n === 38) Object.assign(e, { look: 'down', hand: [3, -20] });
      if (n === 35 || n === 37 || n === 39 || n === 40) e.look = 'down';
      at.esau = e;
    }
    if (n >= 106) at.esau = { person: 'esau', x: n === 109 ? 760 : 640, dir: 1, scale: 3, y: FLOOR + 6, look: 'ahead', hold: n === 109 ? 'staff' : undefined };
    // Rebekah, mostly on her side of the curtain
    const rb = { person: 'rebekah', x: 420, dir: -1, scale: 3, y: FLOOR + 2 };
    if (n === 5) Object.assign(rb, { x: 330, hand: [2, -22], look: 'ahead' });
    if (n >= 6 && n <= 13) Object.assign(rb, { x: 410, dir: 1, hand: n === 8 || n === 13 ? [7, -16] : n === 9 ? [9, -12] : null });
    if (n === 14) Object.assign(rb, { x: HEARTH - 26, dir: 1, pose: 'work' });
    if (n === 15 || n === 16) Object.assign(rb, { x: 432, dir: 1, hand: n === 16 ? [8, -20] : [7, -12] });
    if (n === 17) Object.assign(rb, { x: 432, dir: 1, hand: [9, -14] });
    if (n >= 18 && n <= 29) Object.assign(rb, { x: 328, dir: -1, hand: n === 22 || n === 27 ? [2, -20] : null, look: 'ahead' });
    if (n >= 30 && n <= 40) Object.assign(rb, { x: 380, dir: -1, look: 'down' });
    if (n === 41) Object.assign(rb, { x: 420, dir: 1, look: 'ahead' });
    if (n >= 42 && n <= 45) Object.assign(rb, { x: 430, dir: 1, hand: [8, -16] });
    if (n === 46) Object.assign(rb, { x: 236, dir: -1, hand: [7, -14], look: 'down' });
    if (n >= 101) Object.assign(rb, { x: n === 105 ? 560 : 360, dir: n === 105 ? 1 : -1, look: 'ahead', hand: n === 105 ? [8, -14] : null });
    at.rebekah = rb;
    // Jacob
    const ja = { person: 'jacob', x: 470, dir: -1, scale: 3, y: FLOOR + 8 };
    if (n <= 5) delete at.jacob;
    else {
      const esauClothes = n >= 15 && n <= 30;
      if (esauClothes) Object.assign(ja, { wear: 'skins', wearReveal: n === 15 ? Math.min(1, v / 3) : 1 });
      if (n >= 6 && n <= 8) ja.look = 'ahead';
      if (n === 9 || n === 10) ja.look = 'down';
      if (n === 11 || n === 12) Object.assign(ja, { hand: [7, -14], look: 'ahead' });
      if (n === 13) ja.look = 'down';
      if (n === 14) Object.assign(ja, { x: 520, dir: -1, hold: 'sack' });
      if (n === 16) ja.look = 'down';
      if (n === 17) Object.assign(ja, { hand: [7, -12] });
      if (n === 18) Object.assign(ja, { x: 276, hand: [8, -12] });
      if (n >= 19 && n <= 29) Object.assign(ja, { x: n === 26 || n === 27 ? 168 : 182, pose: 'kneel', y: FLOOR + 6, look: n === 21 || n === 23 ? 'down' : 'ahead', hand: n === 22 || n === 23 ? [7, -10] : n === 19 || n === 20 || n === 24 ? [6, -12] : n === 25 ? [8, -14] : null });
      if (n >= 28 && n <= 29) ja.look = 'down';
      if (n === 30) Object.assign(ja, { x: 650, dir: 1 });
      if (n >= 31 && n <= 41) delete ja.x;
      if (n >= 42 && n <= 45) Object.assign(ja, { x: 470, dir: -1, look: n === 42 ? 'ahead' : 'down', hand: n === 44 ? [6, -12] : null });
      if (n === 46) delete ja.x;
      if (n >= 101 && n <= 104) Object.assign(ja, { x: 182, pose: 'kneel', y: FLOOR + 6, look: 'down', hold: undefined });
      if (n === 105) Object.assign(ja, { x: 740, dir: 1, hold: 'staff' });
      if (n >= 106) delete ja.x;
      if (ja.x !== undefined) at.jacob = ja;
    }
    return at;
  }
  const CAM = (n) => (n <= 4 ? 20 : n === 5 ? 60 : n <= 17 ? 230 : n <= 29 ? 60 : n === 30 ? 230 : n <= 40 ? 40 : n <= 45 ? 230 : n === 46 ? 60 : n <= 104 ? 40 : 240);

  D.scene({
    id: 'blessing',
    textArea: 'top',
    verses: {
      '27:1': 'Inside Isaac’s tent. He is old and his eyes are dim; he calls Esau, who kneels by his bed: here I am.',
      '27:2': 'I am old; I do not know the day of my death.',
      '27:3': 'Take your quiver and your bow, go out to the field, and hunt me venison.',
      '27:4': 'Make me the savoury meat I love, that I may bless you before I die.',
      '27:5': 'Esau goes out with his bow. Behind the curtain, Rebekah has heard every word.',
      '27:6': 'On her side of the tent she calls Jacob to her and tells him.',
      '27:7': 'Your father said: bring me venison, that I may eat and bless you before I die.',
      '27:8': 'She lifts her hand: now, my son, do as I say.',
      '27:9': 'Go to the flock and bring me two good kids of the goats.',
      '27:10': 'You will take it to your father, and he will bless you.',
      '27:11': 'Jacob holds out his smooth arm: Esau is a hairy man, and I am smooth.',
      '27:12': 'If my father feels me, I will bring a curse on myself, not a blessing.',
      '27:13': 'Upon me be your curse, my son. Only do as I say.',
      '27:14': 'He brings the kids; she cooks at the hearth the savoury meat his father loves.',
      '27:15': 'She dresses Jacob in Esau’s best clothes.',
      '27:16': 'She lays the kids’ skins on his hands and on the smooth of his neck.',
      '27:17': 'She puts the meat and the bread into his hands.',
      '27:18': 'Jacob steps round the curtain: my father. Here I am; who are you, my son?',
      '27:19': 'He kneels: I am Esau your firstborn. Sit up and eat, and bless me.',
      '27:20': 'How did you find it so quickly, my son? Because the LORD your God brought it to me.',
      '27:21': 'Isaac reaches out: come near, that I may feel you.',
      '27:22': 'He feels the hands: the voice is Jacob’s voice, but the hands are the hands of Esau. Behind the curtain Rebekah holds her breath.',
      '27:23': 'He does not know him, because his hands are hairy like Esau’s.',
      '27:24': 'Are you really my son Esau? I am.',
      '27:25': 'Isaac eats, and Jacob brings him wine, and he drinks.',
      '27:26': 'Come near now and kiss me, my son.',
      '27:27': 'He kisses him and smells his clothes: the smell of my son is as a field the LORD has blessed.',
      '27:28': 'His hands lift over Jacob: God give you the dew of heaven, the fatness of the earth, corn and wine.',
      '27:29': 'Let peoples serve you and nations bow down to you; be lord over your brothers.',
      '27:30': 'Jacob has hardly slipped out of the door when Esau comes in from the hunt.',
      '27:31': 'He kneels with his dish: let my father arise and eat of his son’s venison.',
      '27:32': 'Who are you? I am your son, your firstborn, Esau.',
      '27:33': 'Isaac trembles very greatly: who then was it that brought me venison? I have blessed him, and he shall be blessed.',
      '27:34': 'Esau cries out with a great and bitter cry: bless me, me also, my father!',
      '27:35': 'Your brother came with cunning and has taken your blessing.',
      '27:36': 'Is he not rightly named Jacob? Twice he has supplanted me: my birthright, and now my blessing.',
      '27:37': 'I have made him your lord. What can I do for you, my son?',
      '27:38': 'Have you only one blessing, my father? Esau lifts up his voice and weeps.',
      '27:39': 'Isaac lays his hand toward him: away from the fatness of the earth shall your dwelling be.',
      '27:40': 'By your sword you shall live and serve your brother, until you break his yoke from your neck.',
      '27:41': 'Evening. Esau stands in the doorway, his back to us: when my father is mourned, I will kill Jacob.',
      '27:42': 'Rebekah is told. She calls Jacob to her: your brother means to kill you.',
      '27:43': 'Obey me: rise, flee to Laban my brother in Haran.',
      '27:44': 'Stay with him a while, until your brother’s fury turns away.',
      '27:45': 'Then I will send for you. Why should I lose you both in one day?',
      '27:46': 'She goes round to Isaac: I am weary of my life because of the daughters of Heth.',
      '28:1': 'Morning. Isaac calls Jacob, who kneels by the bed, and blesses him: take no wife of the Canaanites.',
      '28:2': 'He points the way: go to Padan-aram, to Bethuel’s house, and marry one of Laban’s daughters.',
      '28:3': 'His hands over Jacob’s head: God Almighty bless you and make you a multitude of peoples.',
      '28:4': 'And give you the blessing of Abraham, and the land where you are a stranger.',
      '28:5': 'Jacob takes his staff and goes out of the door toward Padan-aram; Rebekah lifts her hand after him.',
      '28:6': 'Esau stands in the doorway and sees that Jacob has been blessed and sent away.',
      '28:7': 'Jacob has obeyed his father and mother and is gone.',
      '28:8': 'Esau sees that the daughters of Canaan do not please his father.',
      '28:9': 'He goes off to Ishmael, and takes Mahalath, Ishmael’s daughter, as another wife.',
    },

    setup(k) {
      return { tent: paintTent(k), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = vn(s.cur);
      const { night } = D.daylight(f, s, SKIES, skyName(n), 150, 3);
      f.camera(s.track('cam', CAM(n), n === 30 || n === 105 ? 2 : 3));
      D.shine(f, 900, -40, { r: 1, halo: 1 });
      f.haze = 0.1; f.wash = 0.7;
      // outside: the field through the door
      f.layer(A.tent.field, 1, { x: DOOR[0] - 10, y: 0 });
      // walkers seen out in the field, going away (27:5, 28:5, 28:9)
      f.layer(A.tent.L, 1);
      // inside is dim: the light comes from the door, the lamp and the hearth
      f.ambient = f.ambient.map((c) => c * 0.8);
      f.light(DOOR[0] - 20, 200, 200, 0.55, 1);
      const P = f.at(1);
      // the lamp on Isaac's side, which he cannot see
      P.rect(LAMP - 1, FLOOR - 40, 3, 40, PAL.wood[2]); P.ellipse(LAMP, FLOOR - 41, 6, 2.2, PAL.terra[2]);
      D.fire(P.as('lamp'), t, LAMP + 4, FLOOR - 43, 1, 7, 1);
      f.light(LAMP, FLOOR - 50, 120, 0.55, 1);
      // the hearth on Rebekah's side, high while she cooks (27:14-17)
      const heat = s.track('heat', n >= 14 && n <= 17 ? 1 : 0.4, 2);
      for (let i = 0; i < 7; i++) { const a = i * 0.9; P.rect(HEARTH + Math.cos(a) * 12 - 1, FLOOR + 4 + Math.sin(a) * 3, 4, 3, i % 2 ? PAL.stone[2] : PAL.stone[3]); }
      D.fire(P.as('hearth'), t, HEARTH, FLOOR + 4, 7, 14 * heat + 4, Math.max(0.4, heat));
      f.light(HEARTH, FLOOR - 10, 110, 0.5 * heat + 0.15, 1);
      if (n >= 14 && n <= 17) { P.ellipse(HEARTH, FLOOR - 6, 10, 8, PAL.terra[3]); P.ellipse(HEARTH, FLOOR - 13, 8, 2, PAL.terra[1]); }
      // the two kids of the goats (27:14)
      if (n === 14) for (let i = 0; i < 2; i++) D.creature(P, 'calf', 560 + i * 16, FLOOR + 10 + i * 4, { dir: -1, pose: undefined, frame: 0 });
      // Esau's quiver and bow on the tent wall, until he takes them (27:3)
      const arms = s.track('arms', n <= 3 ? 1 : 0, 1.5);
      if (arms > 0.01) { const W = f.at(1, { reveal: arms }).as('bow'); for (let i = 0; i < 30; i++) W.put(236 + Math.round(Math.sin(i / 30 * Math.PI) * 8), 120 + i, PAL.wood[1]); W.line(236, 120, 236, 150, PAL.cream, 1); W.rect(256, 124, 6, 24, (x, y) => (y < 128 ? 0xd8c8a8 : 0x8a5a38)); }
      drawCurtain(f, t, s.track('lift', n === 18 || n === 46 ? 1 : 0, 1));
      const at = D.drawCast(f, s, A.mem, cast(n, v), START, { walk: (k) => (k === 'esau' && (n === 30 || n === 5) ? { pace: 90, max: 3 } : { pace: 60, max: 4 }), wind: 0.2 });
      // the dish and bread in Jacob's hands (27:17-25), Esau's dish (27:31)
      const dish = (p, dir) => { P.ellipse(Math.round(p.x) + dir * 24, p.y - 40, 9, 3, PAL.terra[3]); P.ellipse(Math.round(p.x) + dir * 24, p.y - 42, 7, 2, 0x8e3c2c); };
      if (at.jacob && n >= 17 && n <= 25) dish(at.jacob, -1);
      if (at.esau && n === 31) dish(at.esau, -1);
      // the kid skins on his hands and neck (27:16-29)
      if (at.jacob && n >= 16 && n <= 29) { const S = D.scaled(P.as('jacob'), Math.round(at.jacob.x), at.jacob.y, 3), x = Math.round(at.jacob.x), y = at.jacob.y, kneel = n >= 19; for (let dx = -1; dx <= 1; dx++) S.put(x - dx, y - (kneel ? 13 : 19), 0x3a2a22); }
      // the blessing: a warmth gathering over them (27:27-29, 28:3-4)
      A.bless = s.track('bless', (n >= 27 && n <= 29) || (n >= 103 && n <= 104) ? 1 : n === 101 || n === 102 ? 0.5 : 0, 2.5);
      if (A.bless > 0.01) f.light(150, 170, 120, A.bless * 0.6, 1);
      // Esau's red evening in the door (27:41)
      A.red = s.track('red', n === 41 ? 1 : 0, 2);
      if (A.red > 0.01) f.light(DOOR[0] + 30, 210, 150, A.red * 0.5, 1);
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now;
      // dust turning in the light from the door, and the smoke of the lamp
      for (let i = 0; i < 30; i++) { const x = f.sx(DOOR[0] - 120 + D.mod(h2(i, 1) * 140 + t * 3, 140), 1), y = 110 + h2(i, 3) * 120 + Math.sin(t * 0.6 + i) * 6; if (Math.sin(t * 1.2 + i * 1.7) > 0.2) f.add(x, y, 0.3, 0.26, 0.14); }
      D.particles(t, 0.7, 5, (i, age, k) => f.puff(f.sx(LAMP + 4, 1) + Math.sin(i + age) * 2, FLOOR - 52 - age * 9, 1 + k * 3, 0.2 * (1 - k), 0x8a7a70));
      // a beam through the gap at the ridge, falling on Isaac's bed by day
      D.shaft(f, t, f.sx(160, 1), 214, 0.35 + A.bless * 0.6 - (A.n >= 41 && A.n <= 46 ? 0.35 : 0), { spread: 30 + A.bless * 20, lean: 40, color: 0xffeccc });
    },
  });
})(globalThis.Diorama);
