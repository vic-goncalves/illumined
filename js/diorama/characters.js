// The shared palette and the living things that appear in more than one scene: people and animals.
// Everything else (land, trees, water, light) is painted by each scene itself.
(function (D) {
  'use strict';
  const { clamp } = D;

  // Honey-gold sunlight, terracotta, weathered wood, soft greens, gentle blue shadows.
  D.PAL = {
    honey: [0xfff3d0, 0xf8dc98, 0xeec06a, 0xd89a42, 0xa86e2c],
    terra: [0xeeb08a, 0xd88a60, 0xb86a44, 0x8e4c34, 0x5e3226],
    wood: [0xc4a07a, 0x9a7a58, 0x735840, 0x4e3c30, 0x30262a],
    green: [0xe0e6a0, 0xb8cc78, 0x8cae5a, 0x6a8e4a, 0x4e6e40, 0x345038, 0x22362c],
    blue: [0xe4ecf2, 0xb8cce0, 0x8aa6c8, 0x6680aa, 0x4a5e88, 0x34446a, 0x222c4c, 0x141a30, 0x0a0c18],
    stone: [0xe8dcc6, 0xc8b8a0, 0xa09080, 0x7a6c66, 0x524850],
    sand: [0xf4e2b8, 0xe2c690, 0xc8a670],
    cream: 0xfaf2de,
    ink: 0x1c1418,
  };

  const PEOPLE = {
    adam: { skin: [0xc88a64, 0xa86a4c, 0x7e4a38], hair: [0x5a3828, 0x3a2420], beard: true },
    eve: { skin: [0xd89c78, 0xb87c5c, 0x8c5642], hair: [0x6e3a24, 0x4a2418], long: true },
    // Genesis 4. wear and cloth are what each usually wears, so they look the same in every scene.
    cain: { skin: [0xb87a56, 0x96603f, 0x6c4030], hair: [0x3a2a24, 0x22181a], beard: true, wear: 'tunic', cloth: [0xb4644e, 0x8e4a3a, 0x62302a] },
    abel: { skin: [0xd49a74, 0xb47a58, 0x86543e], hair: [0x8a5a34, 0x5e3a24], beard: true, wear: 'tunic', cloth: [0xf4ecdc, 0xd8ccb4, 0xa8987e] },
    seth: { skin: [0xcc9068, 0xac704e, 0x80503a], hair: [0x6a4430, 0x48302a], beard: true, wear: 'tunic', cloth: [0xe8d0a0, 0xc8a670, 0x9a7a50] },
    cainwife: { skin: [0xc88e6a, 0xa66e4e, 0x7a4c38], hair: [0x3e2620, 0x26181a], long: true, wear: 'tunic', cloth: [0xd8a088, 0xb87c66, 0x8a5848] },
    lamech: { skin: [0xb07250, 0x8e5a3e, 0x64402e], hair: [0x2e2220, 0x1c1418], beard: true, wear: 'tunic', cloth: [0xc86a4a, 0xa04e38, 0x6e3428] },
    adah: { skin: [0xd09470, 0xb07454, 0x84523e], hair: [0x4a2c22, 0x2e1c1a], long: true, wear: 'tunic', cloth: [0x9ab0c8, 0x7088a8, 0x4e6284] },
    zillah: { skin: [0xc08460, 0xa06446, 0x764634], hair: [0x6a3a28, 0x48261c], long: true, wear: 'tunic', cloth: [0xe8c070, 0xc89a48, 0x9a7034] },
    jabal: { skin: [0xbc7e58, 0x9a6242, 0x704432], hair: [0x4a3226, 0x2e201c], beard: true, wear: 'tunic', cloth: [0xe0d4bc, 0xc0b098, 0x8e806c] },
    jubal: { skin: [0xc88c66, 0xa86c4c, 0x7c4c38], hair: [0x5a3a2a, 0x3a2620], wear: 'tunic', cloth: [0xa8c08a, 0x82986a, 0x5e7050] },
    tubalcain: { skin: [0xa8684a, 0x885236, 0x5e3a2a], hair: [0x2a1e1c, 0x18120e], beard: true, wear: 'tunic', cloth: [0x8a7a6a, 0x6a5c50, 0x4a4038] },
    naamah: { skin: [0xd8a07c, 0xb8805e, 0x8a5a44], hair: [0x2e1e1a, 0x1c1214], long: true, wear: 'tunic', cloth: [0xe8b4b0, 0xc88e8c, 0x9a6664] },
  };
  // Genesis 5: the line of Seth to Noah and his sons, and generic family (sons, daughters, wives) that
  // any scene can dress with its own cloth.
  const SKIN = [[0xd49a74, 0xb47a58, 0x86543e], [0xc88a64, 0xa86a4c, 0x7e4a38], [0xb87a56, 0x96603f, 0x6c4030], [0xcc9068, 0xac704e, 0x80503a], [0xc08460, 0xa06446, 0x764634]];
  const HAIR = [[0x5a3a2a, 0x3a2620], [0x3a2a24, 0x22181a], [0x6a4430, 0x48302a], [0x2e2220, 0x1c1418], [0x7a4a2c, 0x50301e]];
  const person = (skin, hair, cloth, more) => Object.assign({ skin: SKIN[skin], hair: HAIR[hair], wear: 'tunic', cloth }, more);
  Object.assign(PEOPLE, {
    enos: person(1, 0, [0xd8c8a0, 0xb8a47c, 0x8a7a5a], { beard: true }),
    cainan: person(4, 1, [0xa8b890, 0x84966e, 0x5e6e50], { beard: true }),
    mahalaleel: person(0, 2, [0xd0a890, 0xb08470, 0x825e50], { beard: true }),
    jared: person(2, 3, [0xb8b8c8, 0x9494a8, 0x6a6a80], { beard: true }),
    enoch: person(3, 4, [0xf4ecdc, 0xdcd0b8, 0xa89a82], { beard: true }),
    methuselah: person(1, 1, [0x9a8a7a, 0x7a6a5c, 0x564a40], { beard: true }),
    lamech2: person(4, 0, [0xc8a070, 0xa8804e, 0x7a5a38], { beard: true }), // Noah's father, of Seth's line
    noah: person(0, 4, [0xe0cca8, 0xc0a880, 0x8e7a5a], { beard: true }),
    shem: person(1, 2, [0x9ab0c8, 0x7088a8, 0x4e6284], { beard: true }),
    ham: person(2, 1, [0xc87a5a, 0xa45c42, 0x743e30], { beard: true }),
    japheth: person(3, 4, [0xb0c090, 0x8ca06e, 0x667852], { beard: true }),
    wife: person(0, 0, [0xd8a088, 0xb87c66, 0x8a5848], { long: true }),
    son: person(3, 1, [0xc8b490, 0xa89070, 0x7a6850], { beard: true }),
    son2: person(2, 0, [0x8aa0b8, 0x6a8098, 0x4c5e74]),
    daughter: person(1, 4, [0xe8c070, 0xc89a48, 0x9a7034], { long: true }),
    daughter2: person(4, 3, [0xd8b0c0, 0xb88ca0, 0x8a6478], { long: true }),
    // Genesis 6-9: Noah's wife and his sons' wives
    noahwife: person(1, 3, [0xb8a0c8, 0x9480a8, 0x6c5c80], { long: true }),
    shemwife: person(0, 2, [0xe0b890, 0xc0966c, 0x92704c], { long: true }),
    hamwife: person(2, 3, [0xd89878, 0xb4765a, 0x865440], { long: true }),
    japhethwife: person(3, 0, [0xa8c8c0, 0x84a8a0, 0x5e807a], { long: true }),
    // Genesis 11-: Terah's house
    terah: person(2, 1, [0x8a7a9a, 0x6a5c7a, 0x4c4258], { beard: true }),
    abram: person(1, 0, [0xd8c8a8, 0xb8a480, 0x8a7a5a], { beard: true }),
    sarai: person(0, 3, [0x9a3a4a, 0x7a2c3a, 0x561e2a], { long: true }),
    lot: person(3, 2, [0x8ab0a0, 0x6a907e, 0x4c6a5c], { beard: true }),
    nahor: person(4, 1, [0xc0a070, 0x9a7c50, 0x6e5838], { beard: true }),
    haran: person(2, 4, [0xb0b8c8, 0x8c94a8, 0x646c80], { beard: true }),
    milcah: person(4, 4, [0xe8d090, 0xc8ac68, 0x9a8048], { long: true }),
    pharaoh: person(2, 3, [0xfaf6ea, 0xe4dcc8, 0xd8a840], { beard: false }),
    egyptian: person(4, 3, [0xf4f0e4, 0xdcd4c0, 0xaca28a]),
    melchizedek: person(1, 2, [0xfcfaf2, 0xece6d4, 0xc8bea4], { beard: true }),
    sodomking: person(2, 1, [0xa04a7a, 0x7e3460, 0x582444], { beard: true }),
    eliezer: person(3, 3, [0x7a8a9a, 0x5e6e7e, 0x444f5c], { beard: true }),
    hagar: person(2, 3, [0xf4f0e4, 0x8aa8c8, 0x5a7898], { long: true }),
    ishmael: person(2, 3, [0xc8a878, 0xa88a5a, 0x7a6440]),
    // Genesis 18-19: the three who come to Mamre (the LORD and two angels), dressed as travellers
    visitor: person(1, 2, [0xfaf2dc, 0xe8d8b0, 0xb8a47a], { beard: true }),
    angel: person(3, 1, [0xe8eef2, 0xc4d0dc, 0x94a2b4], { beard: true }),
    angel2: person(0, 4, [0xf2e6cc, 0xd6c4a2, 0xa69472], { beard: true }),
    lotwife: person(1, 1, [0xe8b0bc, 0xc88a98, 0x9a6070], { long: true }),
    abimelech: person(2, 2, [0x5a7ab0, 0x3e5a8e, 0x2a3e66], { beard: true }), // king of Gerar (Genesis 20, 21, 26)
    phichol: person(4, 1, [0xb8704a, 0x925438, 0x683c2a], { beard: true }), // captain of Abimelech's host
    // Genesis 22-: Isaac grown to a youth, and Rebekah
    isaac: person(0, 0, [0x9ab8d8, 0x7090b8, 0x4e6a92]),
    rebekah: person(0, 4, [0xe8a070, 0xc8804e, 0x9a5c38], { long: true }),
    // Genesis 24-: Isaac grown, and Rebekah's house in Haran
    isaacman: person(0, 0, [0x9ab8d8, 0x7090b8, 0x4e6a92], { beard: true }),
    laban: person(3, 1, [0xb8a050, 0x947c38, 0x6a5828], { beard: true }),
    bethuel: person(1, 3, [0x7a6a8a, 0x5e5070, 0x443a54], { beard: true }),
    rachel: person(0, 1, [0xd88a9a, 0xb86a7a, 0x8a4a5a], { long: true }),
    leah: person(3, 0, [0x6a9ab8, 0x4e7a98, 0x365a74], { long: true }),
    zilpah: person(2, 3, [0xc8b878, 0xa89858, 0x7a6c40], { long: true }),
    bilhah: person(4, 1, [0xa8c09a, 0x86a07a, 0x607a58], { long: true }),
    esau: { skin: SKIN[2], hair: [0xd0703a, 0x9a4422], beard: true, wear: 'skins' }, // red and hairy, a man of the field
    // Exodus
    jacob: person(2, 0, [0x8a6a9a, 0x6a4e7a, 0x4a3658], { beard: true }),
    joseph: person(0, 1, [0xfaf6ea, 0xe4dcc8, 0xc8a040]), // dressed as an Egyptian lord
    newking: person(1, 3, [0xfaf6ea, 0xd8b048, 0x3a4a8a]), // the king who knew not Joseph
    shiphrah: person(1, 0, [0xa8d0c0, 0x80aa98, 0x5a8070], { long: true }),
    puah: person(3, 2, [0xe8c47c, 0xc8a05a, 0x9a7640], { long: true }),
    taskmaster: person(4, 3, [0xf0e8d4, 0xb84a3a, 0x7a2e26]),
    amram: person(3, 1, [0x9a8ab0, 0x7a6a92, 0x564a6a], { beard: true }),
    jochebed: person(1, 0, [0x7aa8a0, 0x5a8880, 0x3e6460], { long: true }),
    miriam: person(0, 4, [0xe8d088, 0xc8ac60, 0x9a8040], { long: true }),
    princess: person(0, 3, [0xfcfaf0, 0x7ac0c0, 0xd8a840], { long: true }), // Pharaoh's daughter
    moses: person(1, 2, [0xd85a4a, 0xb04436, 0x7e3028], { beard: true }),
    reuel: person(2, 0, [0xd8c49c, 0xb8a078, 0x8a7656], { beard: true }), // the priest of Midian (Jethro)
    zipporah: person(3, 3, [0xb07ac0, 0x8c5c9e, 0x664476], { long: true }),
    aaron: person(2, 1, [0xe8d8a8, 0x6a7ac0, 0x4a5490], { beard: true }),
    eleazar: person(0, 1, [0xe8e0cc, 0xb8a888, 0x8a7a60], { beard: true }), // Aaron's son, the priest after him
    egyptwoman: person(4, 3, [0xf8f4ea, 0xe0d8c4, 0x4a8a9a], { long: true }),
    // Joshua to 2 Samuel
    joshua: person(3, 2, [0xf0c060, 0xc89040, 0x8a602e], { beard: true }),
    gideon: person(4, 0, [0x9cb070, 0x748a50, 0x505f38], { beard: true }),
    naomi: person(2, 3, [0x8a7c9c, 0x685a7c, 0x4a3e5a], { long: true }),
    ruth: person(0, 1, [0x68b0b8, 0x468c98, 0x306470], { long: true }),
    boaz: person(3, 0, [0xf0e0b8, 0xc89850, 0x8c6434], { beard: true }),
    hannah: person(1, 4, [0xd8909c, 0xb06a7c, 0x7c465a], { long: true }),
    eli: person(4, 1, [0xf0e8d4, 0xc8b898, 0x8c7c64], { beard: true }),
    samuel: person(0, 0, [0xf4ecd8, 0xd8c8a4, 0xa0906c]),
    saul: person(2, 1, [0x9a5ab0, 0x74408c, 0x4e2a62], { beard: true }),
    david: { skin: [0xe0a078, 0xc07c58, 0x905440], hair: [0xb8643a, 0x884022], wear: 'tunic', cloth: [0xd8c49c, 0xb09870, 0x7c684c] }, // ruddy, and of a fair countenance
    jonathan: person(3, 4, [0x70a0d8, 0x4c78b0, 0x34547c], { beard: true }),
    elijah: { ...person(3, 4, [0xb08c64, 0x846448, 0x584434], { beard: true }), hair: [0x74645c, 0x4c403c] },
    elisha: person(2, 4, [0x7c9cb4, 0x587890, 0x3c5468], { beard: true }),
    ahab: person(3, 4, [0x8c4c94, 0x64346c, 0x442448], { beard: true }),
    // Matthew 1-2, Luke 1-2
    mary: person(0, 1, [0x6c9cdc, 0x4470b4, 0x2c4c84], { long: true }), // the mother of Jesus
    nazjoseph: person(1, 0, [0xd89850, 0xac7038, 0x784a28], { beard: true }), // Joseph of Nazareth, the carpenter
    // Luke 24
    baptist: person(2, 1, [0xc8a070, 0xa07848, 0x583828], { beard: true, long: true }), // John, in camel's hair with a leather girdle
    jesus: person(1, 0, [0xfaf6ec, 0xe4dccb, 0xb8aa94], { beard: true }),
    magdalene: person(0, 1, [0xc85a6a, 0xa4444e, 0x763038], { long: true }),
    joanna: person(3, 4, [0x8ab4c8, 0x6a92a8, 0x4c6c80], { long: true }),
    marymother: person(2, 0, [0x7a8ab8, 0x5e6c98, 0x444e70], { long: true }), // Mary the mother of James
    peter: person(4, 0, [0x7aa070, 0x5e8056, 0x445c3e], { beard: true }),
    andrew: person(3, 0, [0x7094b4, 0x507498, 0x385474], { beard: true }),
    james: person(4, 1, [0xc87c58, 0xa05c44, 0x744034], { beard: true }),
    john: person(3, 1, [0xe0bc68, 0xb8904c, 0x886838]),
    // the rest of the twelve (Matthew 10:2-4)
    philip: person(0, 2, [0xd88c70, 0xac6454, 0x784044], { beard: true }),
    bartholomew: person(2, 0, [0x90b0a0, 0x688c80, 0x48645c], { beard: true }),
    thomas: person(3, 3, [0xa0a4c4, 0x787ca4, 0x545878], { beard: true }),
    jamesless: person(1, 4, [0xc8b078, 0x9c8454, 0x6c5c3c]),
    thaddaeus: person(4, 1, [0x8cb8c0, 0x649098, 0x44686c], { beard: true }),
    zealot: person(2, 3, [0xc05c50, 0x94403c, 0x64282c], { beard: true }),
    judas: person(4, 3, [0xa89c60, 0x7c7444, 0x545030], { beard: true }),
    matthew: person(1, 1, [0xb878a8, 0x8c5484, 0x5c365c], { beard: true }), // the publican, in dyed cloth
    cleopas: person(1, 4, [0xd8a860, 0xb88a44, 0x8a6430], { beard: true }),
    disciple: person(3, 2, [0xa890c0, 0x8670a0, 0x605078], { beard: true }),
  });
  D.PEOPLE = PEOPLE;

  // Where the body and the front hand are, in pixels from the feet, before direction and scale.
  function stance(opts) {
    const pose = opts.pose || 'stand', fr = Math.floor(opts.frame || 0);
    const kneel = pose === 'kneel' || pose === 'work', sit = pose === 'sit';
    const hipY = -11 + (kneel ? 6 : sit ? 9 : 0) + (pose === 'walk' && fr % 2 ? -1 : 0), chestY = hipY - 8, headY = chestY - 8, shoulder = chestY + 1;
    let hand;
    if (opts.hand) hand = opts.hand;
    else if (pose === 'raise') hand = [3, headY - 4];
    else if (pose === 'reach') hand = [7, chestY - 2];
    else if (pose === 'work') hand = [5, fr % 2 ? -2 : -4];
    else if (pose === 'kneel') hand = [4, shoulder + 5];
    else if (sit) hand = [4, shoulder + 6];
    else if (pose === 'walk') hand = [1 + (fr % 2 ? -1 : 2), shoulder + 7];
    else hand = [1, shoulder + 8];
    return { kneel, sit, hipY, chestY, headY, shoulder, hand };
  }

  // Calls o.held(P, x, y, dir) at the front hand of someone drawn at (x, y) with the options o, at their scale.
  D.drawHeld = function (P, x, y, o) {
    const k = o.scale || 1, dir = o.dir || 1, [dx, dy] = stance(o).hand;
    o.held(P, Math.round(x + dir * dx * k), Math.round(y + dy * k), dir);
  };

  // Draws a person about 26 pixels tall, feet at (x, y).
  // opts: who, dir (1 faces right), pose ('stand' | 'walk' | 'reach' | 'raise' | 'kneel' | 'sit' | 'lie' | 'work'),
  // look ('ahead' | 'up' | 'down'), frame (walk/work cycle), blink, wind (hair sway, -1..1),
  // hold (draw a fruit in the front hand), hand ([dx, dy] front-hand target, overrides the pose),
  // wear ('fig': an apron of fig leaves; 'skins': a coat of skins; 'tunic': woven, to the knee, in cloth
  // [light, mid, dark]), defaulting to what the person usually wears; wearReveal (0..1, dissolving in);
  // hold: true (a fruit), 'baby' (swaddled, in both arms), 'staff', 'hammer', 'sack', 'censer'; old: grey hair and beard;
  // turban: [light, shade], a wound turban over the hair.
  D.person = function (P, x, y, opts) {
    if (P.as) P = P.as(opts.figure || opts.who); // figure: a name for tools/lint.js, e.g. 'crowd'
    const p = PEOPLE[opts.who];
    const dir = opts.dir || 1, pose = opts.pose || 'stand', fr = Math.floor(opts.frame || 0);
    const [skinHi, skin, skinDk] = p.skin, [hairHi, hair] = opts.old ? [0xe4ddd2, 0xb8b0a6] : p.hair;
    const at = (dx, dy, c) => P.put(x + dir * dx, y + dy, c);
    if (P.shadow) P.shadow(x, y, pose === 'lie' ? 13 : 4, pose === 'lie' ? 5 : pose === 'sit' ? 16 : 25);
    const ln = (x0, y0, x1, y1, c) => P.line(x + dir * x0, y + y0, x + dir * x1, y + y1, c);

    if (pose === 'lie') {
      // lying on one side, head toward -x, knees drawn a little up
      const S = [
        '....hhh.......................',
        '...hhsss.....................',
        '..hhsssse.....................',
        '..hhssssss.lllllllllll........',
        '...hssss.sllllllllllllll......',
        '......ddddddddddddddddddddsss.',
        '.......ddddd.......ddddddd.ss.',
      ];
      const legend = { h: hair, s: skin, l: skinHi, d: skinDk, e: opts.blink ? skinDk : skin };
      // the body (rows l and d) in whatever they wear
      const lying = opts.wear === undefined ? p.wear : opts.wear;
      if (lying === 'tunic') { legend.l = (opts.cloth || p.cloth)[0]; legend.d = (opts.cloth || p.cloth)[1]; }
      else if (lying === 'skins') { legend.l = D.PAL.wood[1]; legend.d = D.PAL.wood[2]; }
      S.forEach((row, j) => { for (let i = 0; i < row.length; i++) if (legend[row[i]]) at(i - 14, j - 7, legend[row[i]]); });
      if (p.long) for (let dx = -18; dx <= -11; dx++) { at(dx, -2, hair); at(dx + 1, -1, hair); }
      return;
    }

    const { kneel, sit, hipY, chestY, headY, shoulder, hand } = stance(opts);

    // legs
    if (sit) {
      for (let dx = 0; dx <= 7; dx++) { at(dx, -2, skin); at(dx, -1, skinDk); }
      at(8, -2, skinDk); at(8, -1, skinDk);
    } else if (kneel) {
      for (let dx = -1; dx <= 3; dx++) at(dx, hipY + 1, skin);
      for (let dy = hipY + 2; dy <= -1; dy++) { at(3, dy, skin); at(4, dy, skinDk); }
      for (let dx = -3; dx <= 3; dx++) at(dx, -1, skinDk);
    } else {
      const stride = pose === 'walk' ? [[-2, 2], [1, -1], [0, 0], [-1, 1]][((fr % 4) + 4) % 4] : [0, 0];
      ln(-1, hipY + 1, -1 + stride[0], -1, skinDk); ln(-2, hipY + 1, -2 + stride[0], -1, skinDk);
      ln(1, hipY + 1, 1 + stride[1], -1, skin); ln(0, hipY + 1, 0 + stride[1], -1, skin);
      at(-2 + stride[0], 0, skinDk); at(-1 + stride[0], 0, skinDk); at(1 + stride[1], 0, skinDk); at(2 + stride[1], 0, skinDk);
    }

    // back arm (behind the body)
    const backHand = pose === 'raise' ? [-4, headY - 3] : pose === 'walk' ? [-2 + (fr % 2 ? 2 : -1), shoulder + 7] : [-3, shoulder + 7];
    ln(-1, shoulder, backHand[0], backHand[1], skinDk);

    // torso: hips in shadow, chest catching the light on the front edge
    for (let dy = chestY; dy <= hipY + 1; dy++) {
      const w = dy < chestY + 3 ? 3 : 2;
      for (let dx = -w; dx <= 2; dx++) at(dx, dy, dx === 2 ? skinHi : dx <= -w + 0 ? skinDk : dy > hipY - 1 ? skinDk : skin);
    }
    // clothing, over the body and under the hair
    const wearing = opts.wear === undefined ? p.wear : opts.wear, cloth = opts.cloth || p.cloth;
    if (wearing && (opts.wearReveal === undefined || opts.wearReveal > 0)) {
      const r = opts.wearReveal === undefined ? 1 : opts.wearReveal;
      const wear = (dx, dy, c) => { if (r >= 1 || ((dx * 7 + dy * 13) & 15) / 16 < r) at(dx, dy, c); };
      const G = D.PAL.green, Wd = D.PAL.wood;
      if (wearing === 'tunic') {
        const [ch, cm, cd] = cloth;
        for (let dy = chestY + 1; dy <= hipY + (kneel || sit ? 3 : 6); dy++) {
          const wide = dy > hipY ? 1 : 0;
          for (let dx = -3 - wide; dx <= 3; dx++) wear(dx, dy, dx <= -2 - wide ? cd : dx === 3 ? ch : (dy === hipY && dx > -2) ? cd : cm);
        }
        wear(0, chestY, cm); wear(1, chestY, cm);
      } else if (wearing === 'fig') {
        for (let dy = hipY - 1; dy <= hipY + 3; dy++)
          for (let dx = -3; dx <= 3; dx++) {
            if (dy === hipY + 3 && (dx + 3) % 2) continue; // the leaves' ragged lower edge
            wear(dx, dy, dy === hipY - 1 ? G[5] : (dx + dy) % 3 === 0 ? G[4] : G[3]);
          }
      } else {
        for (let dy = chestY + 1; dy <= hipY + 5; dy++) {
          const wide = dy > hipY ? 1 : 0;
          for (let dx = -3 - wide; dx <= 3; dx++) wear(dx, dy, dx <= -2 - wide ? Wd[2] : dx === 3 ? Wd[0] : dy === hipY + 5 ? Wd[2] : Wd[1]);
        }
        wear(0, chestY, Wd[1]); wear(1, chestY, Wd[1]); wear(-1, hipY - 1, Wd[3]); wear(0, hipY - 1, Wd[3]); wear(1, hipY - 1, Wd[3]);
      }
    }
    if (p.long) {
      // long hair falling down the back, stirring in the wind
      const sway = Math.round((opts.wind || 0) * 1.5);
      for (let dy = headY; dy <= chestY + 7; dy++) {
        const k = (dy - headY) / 14, off = Math.round(sway * k);
        at(-3 - off, dy, hair); at(-4 - off, dy, dy > headY + 2 ? hair : hairHi);
        if (dy < chestY + 4) at(-2 - off, dy, hair);
      }
      at(-5 - sway, chestY + 6, hair);
    }

    // head
    for (let dy = headY; dy <= headY + 6; dy++)
      for (let dx = -2; dx <= 2; dx++) {
        if ((dy === headY || dy === headY + 6) && (dx === -2 || dx === 2)) continue;
        at(dx, dy, dx === 2 ? skinHi : skin);
      }
    at(0, headY + 7, skinDk); at(-1, headY + 7, skinDk);
    const lookUp = opts.look === 'up', lookDown = opts.look === 'down';
    const eyeY = headY + (lookUp ? 2 : lookDown ? 4 : 3);
    at(3, eyeY + 1, skin);
    if (!opts.blink) at(1, eyeY, 0x24161a);
    if (opts.smile) at(2, headY + 5, skinDk);
    // hair over the crown and the back of the head
    for (let dx = -3; dx <= 2; dx++) at(dx, headY - 1, dx > 0 ? hairHi : hair);
    for (let dx = -3; dx <= 0; dx++) at(dx, headY, hair);
    for (let dy = headY + 1; dy <= headY + 4; dy++) { at(-3, dy, hair); at(-2, dy, dy < headY + 3 ? hair : skin); }
    if (p.beard) { at(1, headY + 6, hair); at(2, headY + 6, hair); at(2, headY + 5, hair); at(0, headY + 6, hair); }
    if (opts.turban) { // a priest's wound linen turban (Leviticus 16:4): over the crown and the back of the head
      for (let dx = -3; dx <= 2; dx++) { at(dx, headY - 2, opts.turban[0]); at(dx, headY - 1, (dx + 1) % 3 ? opts.turban[0] : opts.turban[1]); at(dx, headY, dx < 2 ? opts.turban[1] : opts.turban[0]); }
      at(-3, headY + 1, opts.turban[1]);
    }

    // front arm
    ln(0, shoulder, hand[0], hand[1], skin);
    ln(1, shoulder, hand[0] + (hand[0] > 1 ? 0 : 1), hand[1], skin);
    at(hand[0], hand[1], skinHi);
    if (opts.hold === 'baby') {
      // swaddled, cradled against the chest
      for (let dx = 0; dx <= 4; dx++) for (let dy = -2; dy <= 1; dy++) if (!(dx === 4 && dy === 1)) at(hand[0] - 2 + dx, hand[1] + dy, dy === -2 || dx === 0 ? D.PAL.cream : D.PAL.sand[0]);
      at(hand[0] + 2, hand[1] - 3, skinHi); at(hand[0] + 3, hand[1] - 3, skin); at(hand[0] + 2, hand[1] - 2, skin);
    } else if (opts.hold === 'staff') {
      for (let dy = hand[1] - 6; dy <= 0; dy++) at(hand[0] + 1, dy, D.PAL.wood[2]);
      at(hand[0] + 2, hand[1] - 7, D.PAL.wood[2]); at(hand[0] + 3, hand[1] - 6, D.PAL.wood[2]);
    } else if (opts.hold === 'sack') {
      for (let dx = -1; dx <= 2; dx++) for (let dy = -2; dy <= 1; dy++) at(hand[0] + dx, hand[1] + dy, dy === -2 ? D.PAL.sand[2] : dx === 2 ? D.PAL.wood[1] : D.PAL.sand[1]);
    } else if (opts.hold === 'wood') {
      // a bundle of split wood on the shoulder
      for (let dx = -5; dx <= 4; dx++) for (let dy = -3; dy <= -1; dy++) at(hand[0] + dx - 1, hand[1] + dy, dy === -3 ? D.PAL.wood[0] : (dx + dy) % 3 ? D.PAL.wood[1] : D.PAL.wood[2]);
    } else if (opts.hold === 'fire') {
      // a clay pot of coals, glowing
      at(hand[0], hand[1], D.PAL.terra[3]); at(hand[0] + 1, hand[1], D.PAL.terra[3]); at(hand[0], hand[1] - 1, D.PAL.terra[2]); at(hand[0] + 1, hand[1] - 1, D.PAL.terra[2]);
      if (P.glow) { P.glow(x + dir * hand[0], y + hand[1] - 2, [1, 0.55, 0.2], 0.9); P.glow(x + dir * (hand[0] + 1), y + hand[1] - 2, [1, 0.75, 0.35], 0.8); }
    } else if (opts.hold === 'censer') {
      // a golden fire-pan full of coals, held out on its handle
      at(hand[0] + 1, hand[1], 0xc8a040); at(hand[0] + 2, hand[1], 0xc8a040); at(hand[0] + 3, hand[1], 0xa88030); at(hand[0] + 2, hand[1] + 1, 0x8a6424);
      if (P.glow) { P.glow(x + dir * (hand[0] + 2), y + hand[1] - 1, [1, 0.6, 0.24], 1.2); P.glow(x + dir * (hand[0] + 1), y + hand[1] - 1, [1, 0.78, 0.4], 1); }
    } else if (opts.hold === 'knife') {
      at(hand[0], hand[1] - 1, D.PAL.wood[3]); at(hand[0], hand[1] - 2, D.PAL.stone[1]); at(hand[0], hand[1] - 3, D.PAL.stone[0]); at(hand[0], hand[1] - 4, D.PAL.cream);
    } else if (opts.hold === 'jar') {
      // a water jar on the shoulder
      for (let dx = -2; dx <= 2; dx++) for (let dy = -4; dy <= 0; dy++) if (Math.abs(dx) + Math.abs(dy + 2) < 4) at(hand[0] + dx - 1, hand[1] + dy, dx === 2 ? D.PAL.terra[3] : dy === -4 ? D.PAL.terra[0] : D.PAL.terra[2]);
    } else if (opts.hold === 'hammer') {
      at(hand[0] + 1, hand[1] - 1, D.PAL.wood[1]); at(hand[0] + 2, hand[1] - 2, D.PAL.wood[1]);
      at(hand[0] + 2, hand[1] - 3, D.PAL.stone[3]); at(hand[0] + 3, hand[1] - 3, D.PAL.stone[4]); at(hand[0] + 3, hand[1] - 2, D.PAL.stone[3]);
    } else if (opts.hold) { at(hand[0] + 1, hand[1] - 1, 0xd8502e); at(hand[0] + 1, hand[1], 0xb83a24); at(hand[0] + 2, hand[1] - 1, 0xd8502e); }
    if (pose === 'raise') { ln(0, shoulder, -1, headY - 4, skin); at(-1, headY - 5, skinHi); }
  };

  // Animals as hand-placed pixel sprites (facing right). Two frames each where they walk.
  const SPRITES = {
    sheep: {
      pal: { c: 0xf4ecdc, b: 0xd8ccb4, d: 0x5a4438, e: 0x1c1418 },
      frames: [
        ['..cccccc....', '.cccccccc.dd', 'cccccccccded', 'cbccccccbddd', '.bbbbbbbbb..', '..d.d..d.d..', '..d.d..d.d..'],
        ['..cccccc....', '.cccccccc.dd', 'cccccccccded', 'cbccccccbddd', '.bbbbbbbbb..', '.d..d..d..d.', '.d..d...d.d.'],
      ],
      graze: ['..cccccc....', '.cccccccc...', 'ccccccccccdd', 'cbccccccbded', '.bbbbbbbbbdd', '..d.d..d.d..', '..d.d..d.d..'],
    },
    ox: {
      pal: { c: 0xc89a6a, b: 0xa0704a, a: 0x5e3e2e, h: 0xf0e2c4, e: 0x1c1418 },
      frames: [
        ['...........h..h.', '...........aaaa.', '.ccccccccccaaaaa', 'cbbbbbbbbbbbbaea', 'abbbbbbbbbbbb.aa', '.bbbbbbbbbbbb...', '.bbbbbbbbbbb....', '.a.a.....a.a....', '.a.a.....a.a....', '.a.a.....a.a....'],
        ['...........h..h.', '...........aaaa.', '.ccccccccccaaaaa', 'cbbbbbbbbbbbbaea', 'abbbbbbbbbbbb.aa', '.bbbbbbbbbbbb...', '.bbbbbbbbbbb....', '..a.a...a..a....', '..a.a...a...a...', '..a..a..a...a...'],
      ],
      graze: ['................', '................', '.cccccccccc.....', 'cbbbbbbbbbbbh..h', 'abbbbbbbbbbbaaaa', '.bbbbbbbbbbbaaaa', '.bbbbbbbbbbbbaea', '.a.a.....a.a.aa.', '.a.a.....a.a....', '.a.a.....a.a....'],
    },
    deer: {
      pal: { c: 0xd8a870, b: 0xb07e4e, a: 0x6a4a34, h: 0x8a6a50, w: 0xf4ecdc, e: 0x1c1418 },
      frames: [
        ['..........h.h.', '...........hh.', '...........bb.', '..........bbbe', '..........bb..', '.cccccccccbb..', 'wbbbbbbbbbb...', '.bbbbbbbbbb...', '.a.a....a.a...', '.a.a....a.a...', '.a.a....a.a...'],
        ['..........h.h.', '...........hh.', '...........bb.', '..........bbbe', '..........bb..', '.cccccccccbb..', 'wbbbbbbbbbb...', '.bbbbbbbbbb...', '..a.a..a..a...', '..a..a.a...a..', '.a...a.a...a..'],
      ],
      graze: ['..............', '..............', '..............', '..............', '..............', '.cccccccccc...', 'wbbbbbbbbbbb..', '.bbbbbbbbbbbbh', '.a.a....a.a.bh', '.a.a....a.a.be', '.a.a....a.a...'],
    },
    lion: {
      pal: { c: 0xe8b86a, b: 0xc8904a, m: 0x8a5628, a: 0x6a4428, e: 0x1c1418 },
      frames: [
        ['m.........mmm.', '.a.......mmbmm', '..cccccccmbbbe', '.bbbbbbbmmbbbb', '.bbbbbbbbmmm..', '.bbbbbbbbbb...', '.a.a.....a.a..', '.a.a.....a.a..'],
        ['m.........mmm.', '.a.......mmbmm', '..cccccccmbbbe', '.bbbbbbbmmbbbb', '.bbbbbbbbmmm..', '.bbbbbbbbbb...', '..a.a...a..a..', '.a..a...a...a.'],
      ],
      rest: ['..............', '..............', '..........mmm.', '.........mmbmm', 'm.cccccccmbbbe', '.abbbbbbbmbbbb', '.bbbbbbbbbbbb.', 'aaabbbbbbbbaaa'],
    },
    rabbit: {
      pal: { c: 0xe4d4bc, b: 0xb8a088, a: 0x7a6454, h: 0xd8b8a8, e: 0x1c1418 },
      frames: [['....hh.', '....bh.', '.cbbbbe', 'cbbbbbb', '.bbbbb.', '.a..a..'], ['....hh.', '....bh.', '.cbbbbe', 'cbbbbbb', '.bbbbb.', 'a....a.']],
    },
    camel: {
      pal: { c: 0xe0c48e, b: 0xc4a06a, a: 0x8a6a44, e: 0x1c1418 },
      frames: [
        ['..........aa....', '..........abe...', '...........bb...', '..cccc.....bb...', '.cccccc...bb....', 'bbbbbbbbbbbb....', 'bbbbbbbbbbb.....', '.bbbbbbbbb......', '.a..a...a..a....', '.a..a...a..a....', '.a..a...a..a....', '.a..a...a..a....'],
        ['..........aa....', '..........abe...', '...........bb...', '..cccc.....bb...', '.cccccc...bb....', 'bbbbbbbbbbbb....', 'bbbbbbbbbbb.....', '.bbbbbbbbb......', '..a.a...a...a...', '..a.a...a...a...', '..a..a..a....a..', '..a..a..a....a..'],
      ],
    },
    donkey: {
      pal: { c: 0xb8aa9a, b: 0x8a7e72, a: 0x5a5048, e: 0x1c1418, w: 0xe8e0d4 },
      frames: [
        ['..........a.a.', '..........bbb.', '..........bbeb', '.........bbbww', 'bbbbbbbbbbbb..', 'cbbbbbbbbbb...', '.cbbbbbbbb....', '.a..a...a.a...', '.a..a...a.a...', '.a..a...a.a...'],
        ['..........a.a.', '..........bbb.', '..........bbeb', '.........bbbww', 'bbbbbbbbbbbb..', 'cbbbbbbbbbb...', '.cbbbbbbbb....', '..a.a...a..a..', '..a..a..a...a.', '..a..a..a...a.'],
      ],
      graze: ['..............', '..............', '..............', '..............', 'bbbbbbbbbbbb..', 'cbbbbbbbbbbba.', '.cbbbbbbbbbbba', '.a..a...a.a.bb', '.a..a...a.a.ew', '.a..a...a.a...'],
    },
    calf: {
      pal: { c: 0xe0b88a, b: 0xb88a5e, a: 0x6a4a34, w: 0xf4ecdc, e: 0x1c1418 },
      frames: [
        ['........b.b.', '........bbbb', '.cccccc.bbeb', 'cbbbbbbbbbw.', '.bbwbbbbb...', '.a.a...a.a..', '.a.a...a.a..'],
        ['........b.b.', '........bbbb', '.cccccc.bbeb', 'cbbbbbbbbbw.', '.bbwbbbbb...', '..a.a..a..a.', '.a...a.a...a'],
      ],
    },
    goat: { // the black goat of the Levant: swept-back horns, long ears, a beard, a tail held up
      pal: { c: 0x5a4a40, b: 0x2e2622, a: 0x1c1614, h: 0xb8a88e, d: 0x40342c, e: 0xd8c890 },
      frames: [
        ['...........hh...', '..........h..h..', '...........bbb..', '.........dbbbbe.', 'c........dbbbbbb', 'cc........bb.a..', 'ccccccccccbb....', 'bbbbbbbbbbbb....', '.bbbbbbbbbb.....', '.a.a.....a.a....', '.a.a.....a.a....', '.a.a.....a.a....'],
        ['...........hh...', '..........h..h..', '...........bbb..', '.........dbbbbe.', 'c........dbbbbbb', 'cc........bb.a..', 'ccccccccccbb....', 'bbbbbbbbbbbb....', '.bbbbbbbbbb.....', '..a.a...a..a....', '..a..a..a...a...', '.a...a..a...a...'],
      ],
      graze: ['................', '................', '................', '................', 'c...............', 'cc..............', 'cccccccccc...hh.', 'bbbbbbbbbbbbh..h', '.bbbbbbbbbbbbd..', '.a.a.....a.abbbe', '.a.a.....a.a.bbb', '.a.a.....a.a..a.'],
    },
    lizard: {
      pal: { b: 0xc8904a, a: 0x8a5a30, e: 0x1c1418 },
      frames: [['......bb.', 'aabbbbbbe', '..a..a...'], ['......bb.', 'aabbbbbbe', '.a..a....']],
    },
  };
  D.SPRITES = SPRITES;

  // opts: dir, frame, pose ('walk' | 'graze' | 'rest'), scale (whole numbers only, for keeping pixels even).
  D.creature = function (P, kind, x, y, opts) {
    if (P.as) P = P.as(kind);
    opts = opts || {};
    const s = SPRITES[kind];
    const rows = (opts.pose && s[opts.pose]) || s.frames[Math.floor(opts.frame || 0) % s.frames.length];
    const w = rows[0].length, h = rows.length, dir = opts.dir || 1;
    if (P.shadow) P.shadow(x, y, w * 0.4, h);
    for (let j = 0; j < h; j++)
      for (let i = 0; i < w; i++) {
        const ch = rows[j][i];
        if (ch === '.') continue;
        P.put(x + (dir > 0 ? i - w / 2 : w / 2 - 1 - i), y - h + j, s.pal[ch]);
      }
  };

  // A dromedary drawn twice size, so it stands at the same pixel scale as a person beside it (D.person at
  // scale 2). o: pose ('stand', 'walk', 'kneel', 'drink'), dir, frame, load (a seed: bundles on the hump),
  // t (for chewing). Returns the row a rider sits on.
  const CAMEL_PAL = { c: 0xecd0a0, b: 0xc8a470, d: 0x9a7650, a: 0x6a5038, e: 0x1c1418 };
  const HEAD = ['...................aaa..', '..................abbbe.', '..................abbbbb', '..................bbb.a.'];
  const NECK = ['..................bb....', '.................bb.....', '........cc.......bb.....', '......ccccc.....bb......', '.....ccccccc...bbb......'];
  const BODY = ['....ccbbbbbbbbbbbb......', '...cbbbbbbbbbbbbbb......', '..cbbbbbbbbbbbbbd.......', '..bbbbbbbbbbbbbdd.......', '.abdbbbbbbbbbbdd........', '.a.dddddddddddd.........', '....dd.dd....dd.dd......'];
  const LEGS = ['....d..d......d..d......', '....d..d......d..d......', ...Array(7).fill('....a..a......a..a......'), '...aa.aa.....aa.aa......'];
  const LEGS2 = ['....d...d....d...d......', '....d...d....d...d......', '...a....a...a.....a.....', '...a....a...a.....a.....', '..a.....a...a......a....', '..a.....a..a.......a....', '..a.....a..a.......a....', '..a.....a..a.......a....', '.a......a..a........a...', 'aa.....aa.aa.......aa...'];
  const top26 = (rows) => [...Array(26 - rows.length).fill('........................'), ...rows];
  const CAMEL = {
    stand: [...HEAD, ...NECK, ...BODY, ...LEGS],
    walk: [...HEAD, ...NECK, ...BODY, ...LEGS2],
    kneel: top26([...HEAD, ...NECK, ...BODY.slice(0, 6), 'aaadddddddddddddaa......']),
    drink: top26(['........cc..............', '......ccccc.............', '.....ccccccc............', '....ccbbbbbbbbbbb.......', '...cbbbbbbbbbbbbbb......', '..cbbbbbbbbbbbbbdbb.....', '..bbbbbbbbbbbbbdd.bb....', '.abdbbbbbbbbbbdd...bb...', '.a.dddddddddddd.....bb..', '....dd.dd....dd.dd...bb.', '....d..d......d..d...bb.', '....a..a......a..a..abbe', ...Array(5).fill('....a..a......a..a......'), '...aa.aa.....aa.aa......']),
  };
  const LOAD = [0xb04a3a, 0xf0e0c0, 0x7a3a34, 0x4a6a8a];
  D.camel = function (P, x, y, o) {
    const S = D.scaled(P.as ? P.as('camel') : P, x, y, 2), dir = o.dir || 1;
    let rows = CAMEL[o.pose || 'stand'];
    if (o.pose === 'walk' && Math.floor(o.frame || 0) % 2) rows = CAMEL.stand;
    const w = 24, h = rows.length;
    if (S.shadow) S.shadow(x, y, 8, 20);
    const at = (i, j, c) => S.put(x + (dir > 0 ? i - w / 2 : w / 2 - 1 - i), y - h + j, c);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const ch = rows[j][i]; if (ch !== '.') at(i, j, CAMEL_PAL[ch]); }
    const lift = o.pose === 'kneel' ? 10 : o.pose === 'drink' ? 0 : 0, hump = (o.pose === 'drink' ? 8 : 6) + lift;
    // a chewing jaw while they rest
    if (o.pose === 'kneel' && Math.sin((o.t || 0) * 3 + x) > 0.6) at(22, 13, CAMEL_PAL.b);
    if (o.load) for (let j = 0; j < 6; j++) for (let i = 5; i < 14; i++) {
      if (j === 0 && (i < 7 || i > 11)) continue;
      at(i, hump - 1 + j, j === 5 ? LOAD[2] : (i + j * 2 + o.load) % 7 < 2 ? LOAD[1] : (o.load % 2 ? LOAD[0] : LOAD[3]));
    }
    return y - (h - hump) * 2 + 6;
  };

  // A child about half a grown-up's height, drawn at the same pixel scale as people at o.scale (default 3).
  // o: cloth (a colour), dir, t and seed (for a hop now and then while playing).
  D.child = function (P, x, y, o) {
    o = o || {};
    if (P.as) P = P.as(o.figure || 'children');
    const C = D.scaled(P, x, y, o.scale || 3), dir = o.dir || 1, cloth = o.cloth || 0xd8a088;
    const skin = [0xd49a74, 0xb47a58], hair = 0x4a3226, hop = Math.sin((o.t || 0) * 2 + (o.seed || 0) * 1.7) > 0.92 ? -1 : 0;
    const at = (dx, dy, c) => C.put(x + dir * dx, y + dy + hop, c);
    for (let dy = -12; dy <= -9; dy++) for (let dx = -1; dx <= 1; dx++) at(dx, dy, dx === 1 ? skin[0] : skin[1]);
    for (let dx = -2; dx <= 1; dx++) at(dx, -13, hair); at(-2, -12, hair); at(-2, -11, hair);
    at(1, -11, 0x24161a);
    for (let dy = -8; dy <= -3; dy++) for (let dx = -1; dx <= 1; dx++) at(dx, dy, dx === -1 ? D.mixc(cloth, 0x000000, 0.25) : cloth);
    at(-1, -2, skin[1]); at(1, -2, skin[1]); at(-1, -1, skin[1]); at(1, -1, skin[1]);
  };

  // A small bird: flapping in flight, or perched with folded wings.
  D.bird = function (P, x, y, opts) {
    if (P.as) P = P.as('bird');
    opts = opts || {};
    const c = opts.color || 0x4e3c30, up = Math.floor(opts.frame || 0) % 2 === 0;
    if (opts.perched) { P.put(x, y, c); P.put(x + 1, y, c); P.put(x, y - 1, c); P.put(x + (opts.dir || 1) * 2, y - 1, c); return; }
    P.put(x, y, c);
    if (up) { P.put(x - 1, y - 1, c); P.put(x + 1, y - 1, c); P.put(x - 2, y - 2, c); P.put(x + 2, y - 2, c); }
    else { P.put(x - 1, y, c); P.put(x + 1, y, c); P.put(x - 2, y + 1, c); P.put(x + 2, y + 1, c); }
  };

  // A few birds crossing the sky far off, near row y, for as long as the scene is open.
  D.flock = function (P, t, count, y, color) {
    for (let i = 0; i < count; i++) {
      const x = (D.h2(i, 31) * 520 + t * (13 + D.h2(i, 32) * 5)) % 520 - 20;
      D.bird(P, Math.round(x), Math.round(y + D.h2(i, 33) * 26 + Math.sin(t * 0.8 + i) * 4), { frame: t * 5 + i, color });
    }
  };

  // Eases a value toward 1 over a window of seconds: handy for staggered entrances.
  D.window = (t, start, dur) => clamp((t - start) / dur, 0, 1);
})(globalThis.Diorama);
