// Exodus 6. Night over the brick-yards of Goshen. The LORD speaks to Moses: now you shall see what I will
// do to Pharaoh. I am the LORD; I appeared to Abraham, Isaac and Jacob as God Almighty. I have heard the
// groaning: I will bring you out, I will rid you of bondage, I will redeem you with a stretched-out arm,
// I will take you to me for a people, I will bring you into the land. Moses tells the people, and they
// do not listen for anguish of spirit and cruel bondage. Go to Pharaoh. I am of uncircumcised lips. Then
// the heads of their fathers' houses: Reuben, Simeon, Levi; Gershon, Kohath and Merari; Amram, who
// married Jochebed, and she bore him Aaron and Moses. These are that Aaron and Moses.
// Its own: promises as lights and a lineage as a tree. Each "I will" kindles a light over the dark
// brick-yards; then a tree of light grows up the night, branch by branch, to the two brothers at its foot.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const SKIES = { night: { cols: [0x1a1030, 0x2e1a40, 0x4a2a4a, 0x6a3a48, 0x7a4a48], amb: [0.62, 0.52, 0.56] } };
  const GROUND = 214;
  // the branches of the lineage (6:14-25): [from, to, verse it grows at]
  const ROOT = [240, 206];
  const TS = (p) => [Math.round(240 + (p[0] - 240) * 1.3), Math.round(206 - (206 - p[1]) * 0.85 + 6)];
  const BR = [
    [ROOT, [120, 170], 14], [[120, 170], [80, 130], 14], [[120, 170], [140, 120], 14], // Reuben and his sons
    [ROOT, [180, 160], 15], [[180, 160], [170, 110], 15], // Simeon
    [ROOT, [300, 150], 16], [[300, 150], [250, 110], 16], [[300, 150], [300, 96], 16], [[300, 150], [360, 110], 16], // Levi: Gershon, Kohath, Merari
    [[250, 110], [230, 80], 17], [[300, 96], [290, 70], 18], [[360, 110], [380, 84], 19],
    [[290, 70], [300, 46], 20], [[300, 46], [280, 26], 20], [[300, 46], [326, 26], 20], // Amram: Aaron and Moses
    [[290, 70], [260, 50], 21], [[290, 70], [330, 60], 22], [[280, 26], [250, 14], 23], [[380, 84], [410, 60], 24], [[280, 26], [270, 4], 25],
  ];
  // a great wall of mud brick, the bondage itself, filling the frame
  function paintYard(k) {
    const L = k.layer(480, 270);
    for (let x = 0; x < 480; x++) for (let y = 24; y < GROUND; y++) {
      const row = Math.floor((y - 24) / 7), off = (row % 2) * 9, mortar = (y - 24) % 7 === 0 || D.mod(x + off, 18) === 0;
      const n = vnoise(x / 30, y / 20, 852) * 0.6 + h2(Math.floor((x + off) / 18), row) * 0.5;
      L.put(x, y, mortar ? 0x4a3a32 : [0x9a7860, 0x8a6a54, 0x7a5c48][clamp(Math.floor(n * 2), 0, 2)]);
    }
    for (let x = 0; x < 480; x++) for (let y = 20; y < 24; y++) L.put(x, y, 0x6a5444);
    D.paintLand(L, { top: 0, line: GROUND, seed: 851, cols: [0x6a5a4c, 0x5c4c40, 0x4e4036, 0x42362e] });
    return L;
  }
  D.scene({
    id: 'iam',
    textArea: 'top',
    verses: {
      '6:1': 'Night over the brick-yards. The LORD says to Moses: now you shall see what I will do to Pharaoh; with a strong hand he will drive them out.',
      '6:2': 'I am the LORD.',
      '6:3': 'I appeared to Abraham, Isaac and Jacob as God Almighty; but by my name the LORD I was not known to them.',
      '6:4': 'I established my covenant with them, to give them the land of Canaan where they were strangers.',
      '6:5': 'I have heard the groaning of the children of Israel, whom the Egyptians keep in bondage, and remembered my covenant.',
      '6:6': 'Say: I am the LORD; I will bring you out from under the burdens; I will rid you of their bondage; I will redeem you with a stretched-out arm.',
      '6:7': 'I will take you to me for a people, and I will be your God; you shall know that I am the LORD.',
      '6:8': 'I will bring you into the land I swore to give Abraham, Isaac and Jacob, for a heritage: I am the LORD.',
      '6:9': 'Moses tells the children of Israel, but they do not listen, for anguish of spirit and cruel bondage.',
      '6:10': 'The LORD speaks to Moses:',
      '6:11': 'go in, speak to Pharaoh king of Egypt, that he let the children of Israel go.',
      '6:12': 'Moses: the children of Israel have not listened to me; how then shall Pharaoh hear me, who am of uncircumcised lips?',
      '6:13': 'The LORD speaks to Moses and Aaron, and gives them a charge to the children of Israel and to Pharaoh.',
      '6:14': 'These are the heads of their fathers’ houses. A tree of light begins to grow: the sons of Reuben, Israel’s firstborn.',
      '6:15': 'The sons of Simeon.',
      '6:16': 'The sons of Levi: Gershon, Kohath and Merari. Levi lived a hundred and thirty-seven years.',
      '6:17': 'The sons of Gershon: Libni and Shimi.',
      '6:18': 'The sons of Kohath: Amram, Izhar, Hebron and Uzziel.',
      '6:19': 'The sons of Merari: Mahali and Mushi.',
      '6:20': 'Amram took Jochebed to wife, and she bore him Aaron and Moses.',
      '6:21': 'The sons of Izhar: Korah, Nepheg and Zichri.',
      '6:22': 'The sons of Uzziel: Mishael, Elzaphan and Zithri.',
      '6:23': 'Aaron took Elisheba to wife; she bore him Nadab, Abihu, Eleazar and Ithamar.',
      '6:24': 'The sons of Korah: Assir, Elkanah and Abiasaph.',
      '6:25': 'Eleazar took one of Putiel’s daughters, and she bore him Phinehas.',
      '6:26': 'These are that Aaron and Moses, to whom the LORD said: bring out the children of Israel by their armies.',
      '6:27': 'These are they who spoke to Pharaoh, to bring out the children of Israel; these are that Moses and Aaron.',
      '6:28': 'On the day when the LORD spoke to Moses in Egypt,',
      '6:29': 'the LORD said: I am the LORD; speak to Pharaoh all that I say to you.',
      '6:30': 'And Moses said before the LORD: I am of uncircumcised lips; how shall Pharaoh listen to me?',
    },

    setup(k) { return { yard: paintYard(k), stars: D.makeStars(320, 480, 170), mem: {} }; },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur);
      D.daylight(f, s, SKIES, 'night', GROUND - 40, 3);
      f.camera(0); f.haze = 0.1; f.wash = 0.7;
      D.overcast(f);
      const tree = n >= 14 && n <= 27;
      D.drawStars(f, t, A.stars, tree ? 0.5 : 1);
      f.layer(A.yard, 1);
      const P = f.at(1, { shadow: false });
      // the voice: a light over the yards (6:1-8, 10-13, 28-30)
      const speaks = (n >= 1 && n <= 8) || (n >= 10 && n <= 13) || n >= 28;
      A.voice = s.track('voice', speaks ? (n === 2 || n === 29 ? 1.3 : 1) : 0, 2);
      if (A.voice > 0.01) f.light(240, 110, 200, A.voice * 0.5, 1);
      // the seven promises (6:6-8), lights rising over Egypt one by one
      const promises = n === 6 ? Math.min(3, 1 + Math.floor(v / 2)) : n === 7 ? 5 : n === 8 ? 7 : n > 8 && n < 14 ? 7 : 0;
      const shown = s.track('promises', promises, 0.01);
      for (let i = 0; i < 7; i++) { const k = clamp(shown - i, 0, 1); if (k <= 0) continue; const x = 60 + i * 60, y = 100 - Math.round(Math.sin(i / 6 * Math.PI) * 30); for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) P.glow(x + dx, y + dy, [1, 0.92, 0.66], 1); f.light(x, y, 30, 0.3 * k, 1); }
      // what he names: the three fathers (6:3), the land (6:4), the groaning (6:5)
      if (n === 3) for (let i = 0; i < 3; i++) D.person(D.scaled(D.shapes({ put: (x, y) => P.glow(x, y, [1, 0.92, 0.7], 1), glow() {} }), 160 + i * 80, 170, 2), 160 + i * 80, 170, { who: 'abram', figure: 'vision', dir: 1, old: true, hold: 'staff' });
      if (n === 4) for (let x = 60; x < 420; x++) { const y = 150 - Math.round(Math.abs(Math.sin(x / 40)) * 30 + Math.sin(x / 13) * 4); for (let d = 0; d < 2; d++) P.glow(x, y + d, [0.8, 0.9, 0.6], 1); }
      if (n === 5) for (let i = 0; i < 5; i++) D.person(D.scaled(D.shapes({ put: (x, y) => P.glow(x, y, [0.9, 0.86, 0.8], 1), glow() {} }), 120 + i * 60, 170, 2), 120 + i * 60, 170, { who: 'son', figure: 'vision', dir: 1, pose: 'work' });
      // the lineage, growing (6:14-27)
      if (tree) {
        const T = P.as('lineage');
        for (const [a, b, at] of BR) {
          if (n < at) continue;
          const grow = n === at ? clamp(v / 3, 0, 1) : 1;
          const pa = TS(a), pb = TS(b), len = Math.hypot(pb[0] - pa[0], pb[1] - pa[1]), steps = Math.ceil(len * grow);
          for (let j = 0; j <= steps; j++) { const u = j / Math.max(1, len), x = Math.round(pa[0] + (pb[0] - pa[0]) * u), y = Math.round(pa[1] + (pb[1] - pa[1]) * u); for (const [dx, dy] of [[0, 0], [1, 0], [0, 1]]) T.glow(x + dx, y + dy, [0.9, 0.82, 0.5], 1); }
          if (grow >= 1) { const fresh = at === n; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (dx * dx + dy * dy <= (fresh ? 10 : 5)) T.glow(pb[0] + dx, pb[1] + dy, fresh ? [1, 1, 0.86] : [1, 0.9, 0.6], 1); }
        }
        // Aaron and Moses marked at the top of the tree (6:20, 26-27)
        if (n >= 20) for (const p of [[280, 26], [326, 26]]) { const [x, y] = TS(p), r = n >= 26 ? 9 : 6; for (let a = 0; a < 24; a++) T.glow(x + Math.round(Math.cos(a / 24 * 6.28) * r), y + Math.round(Math.sin(a / 24 * 6.28) * r), [1, 0.86, 0.5], 1); }
      }
      const at = {
        moses: { person: 'moses', x: n === 27 ? 180 : tree ? 220 : 200, dir: n === 11 ? -1 : 1, scale: 3, y: GROUND + 30, look: speaks || tree ? 'up' : 'ahead', hold: 'staff', hand: n === 12 || n === 30 ? [2, -20] : n === 9 ? [8, -14] : n === 6 || n === 7 || n === 8 ? [6, -22] : null, pose: n === 2 ? 'kneel' : 'stand' },
      };
      if (n >= 13) at.aaron = { person: 'aaron', x: n === 27 ? 310 : tree ? 262 : 240, dir: n >= 14 && n <= 25 ? 1 : -1, scale: 3, y: GROUND + 34, look: tree ? 'up' : 'ahead', hand: n === 26 || n === 27 ? [6, -20] : null };
      // the people bent under their burdens, not listening (6:9)
      if (n === 9) for (let i = 0; i < 6; i++) at[`p${i}`] = { person: ['son', 'jubal', 'wife', 'cainan', 'daughter', 'son2'][i], x: 280 + i * 28, dir: -1, scale: 3, y: GROUND + 26 + (i % 2) * 8, pose: 'work', look: 'down' };
      D.drawCast(f, s, A.mem, at, Object.assign({ moses: 200, aaron: 480 }, ...[0, 1, 2, 3, 4, 5].map((i) => ({ [`p${i}`]: 280 + i * 28 }))), { walk: () => ({ pace: 40, max: 3 }), wind: 0.4 });
      // a brick-kiln's glow along the foot of the wall
      f.light(420, GROUND - 6, 180, 0.6, 1); f.light(60, GROUND - 6, 140, 0.45, 1);
      f.light(220, GROUND + 4, 70, 0.4, 1);
      A.n = n;
    },

    post(f, s, A) {
      const t = s.now;
      if (A.voice > 0.01) D.shaft(f, t, 200, GROUND + 30, A.voice * 0.5, { spread: 40, lean: 40, color: 0xfff4dc });
    },
  });
})(globalThis.Diorama);
