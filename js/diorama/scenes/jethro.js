// Exodus 18. Jethro, the priest of Midian, hears what God has done, and brings Zipporah and her two sons,
// Gershom and Eliezer, to Moses at the mount of God. Moses goes out, bows and kisses him, and in the tent
// tells him everything; Jethro rejoices and blesses the LORD, and eats bread with Aaron and the elders
// before God. The next day Moses sits to judge the people from morning to evening, alone. This is not good:
// choose able men, rulers of thousands, hundreds, fifties and tens, and let them judge the small matters.
// Moses does so, and lets his father-in-law go home.
// Its own: a pattern on the plain. We look down from the slope of the mountain onto the camp, and the
// story is drawn in people: one long line winding to a single awning, morning to evening, that breaks up
// into many small rings, each round its own judge. Between, a close goat-hair tent lit by a lamp.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, clamp, mixc, lerp } = D;
  const n_ = (c) => Number(c.split(':')[1]);

  const SKIES = {
    early: { cols: [0x7a9cc8, 0xa8bcd4, 0xdcd4c4, 0xf2d8b0, 0xf8dcb4], amb: [1.0, 0.94, 0.86] },
    day: { cols: [0x5e94cc, 0x8ab4d8, 0xc4d6dc, 0xeae2cc, 0xf4e4c4], amb: [1.06, 1.0, 0.92] },
    late: { cols: [0x6a7ca8, 0x9a98ac, 0xd8b098, 0xf0b882, 0xf6c88e], amb: [1.0, 0.86, 0.74] },
    dusk: { cols: [0x2c3050, 0x50486a, 0x8a5e6a, 0xc07a62, 0xd89466], amb: [0.66, 0.58, 0.6] },
    lamp: { cols: [0x2a2e4c, 0x4a4664, 0x7a5c66, 0xa87060, 0xbc845e], amb: [0.5, 0.44, 0.46] },
  };
  const skyOf = (n) => (n <= 6 ? 'early' : n === 7 ? 'day' : n <= 11 ? 'lamp' : n === 12 ? 'dusk' : n === 13 ? 'early' : n <= 16 ? 'day' : n <= 20 ? 'late' : n <= 23 ? 'dusk' : n <= 26 ? 'day' : 'late');
  const placeOf = (n) => (n >= 8 && n <= 11 ? 'tent' : 'plain');

  // ================================================================ the plain, from the slope above (18:1-7, 12-27)
  const PW = 680, PH = 58, AWN = [330, 176]; // the awning Moses judges under
  function paintPlain(k) {
    const range = k.layer(PW + 80, 80);
    D.paintRange(range, { ridge: (x) => 10 + Math.sin(x / 90) * 10 + vnoise(x / 22, 0, 1801) * 16, cols: [0xd8906a, 0xb06a52, 0x86504a, 0x5e3a3c], foot: 0xd8b494, grain: 22, light: -1, seed: 1802 });
    const land = k.layer(PW + 80, 270);
    D.paintLand(land, {
      top: 0, line: PH, seed: 1803, cols: [0xdcc6a4, 0xd4ba94, 0xcaae86, 0xbea078, 0xb2926a, 0xa4865e],
      marks: [['stone', 3, [0xe8d8bc, 0xa08468, 0x6a5444]]],
      over: (x, wy, p) => { const mid = 120 + (wy - PH) * 1.1 + Math.sin(wy / 18) * 16, half = 3 + p * 12; return Math.abs(x - mid) < half ? ((x + wy) % 7 === 0 ? 0xece0c8 : 0xe4d4b6) : null; }, // a dry wadi bed
    });
    // the camp: tents in clan clusters round an open ground, nearer ones larger
    const CLOTH = [[0x8a6a52, 0x6a5040, 0x4a382e], [0x7a5a4a, 0x5a4236, 0x3e2e28], [0x9a7a5a, 0x7a5e46, 0x5a4434], [0x6a5a50, 0x4e423c, 0x362e2c]];
    const tents = [];
    for (let c = 0; c < 9; c++) {
      const cx = 120 + (c % 5) * 120 + h2(c, 1804) * 40, cy = 92 + Math.floor(c / 5) * 92 + h2(c, 1805) * 20;
      if (Math.hypot(cx - AWN[0], (cy - AWN[1]) * 1.6) < 110 || (cx > AWN[0] && cx < AWN[0] + 330 && cy > AWN[1] - 30)) continue; // the open ground and the line's way
      for (let j = 0; j < 4; j++) {
        const y = Math.round(cy + (h2(c * 7 + j, 1806) - 0.5) * 26), sc = 0.35 + (y - PH) / 300, i = c * 7 + j;
        tents.push({ L: D.paintTent(k, { w: Math.round(56 * sc), h: Math.round(26 * sc), poles: 3, cols: CLOTH[i % 4], stripe: i % 3 === 0 ? 0xc8b898 : null }), x: Math.round(cx + (j - 1.5) * 44 * sc + h2(i, 1807) * 10), y });
      }
    }
    tents.sort((a, b) => a.y - b.y);
    const bush = [0, 1, 2, 3, 4, 5].map((i) => D.paintPlant(k, i % 3 ? 'broom' : 'acacia', 1810 + i, i % 3 ? 0.5 : 0.45));
    const scrub = Array.from({ length: 16 }, (_, i) => ({ L: bush[i % 6], x: Math.round(h2(i, 1811) * PW), y: Math.round(PH + 10 + h2(i, 1812) * 190) })).filter((b) => Math.hypot(b.x - AWN[0], b.y - AWN[1]) > 60).sort((a, b) => a.y - b.y);
    // the awning: a cloth on four poles
    const awning = k.layer(60, 34);
    for (let x = 0; x < 60; x++) for (let y = 0; y < 7; y++) awning.put(x, y + Math.round(Math.abs(x - 30) / 30 * 2), y === 0 ? 0xf4ead0 : (x >> 3) % 2 ? 0xc8a070 : 0xe8d4a8);
    for (const px of [2, 57]) for (let y = 6; y < 34; y++) awning.put(px, y, PAL.wood[2]);
    // the slope we stand on: granite boulders at the near corners
    const near = k.layer(PW + 200, 70);
    for (const [bx, bw, bh] of [[20, 90, 46], [96, 50, 26], [560, 70, 34], [640, 110, 58], [760, 60, 30]]) {
      near.ellipse(bx, 70, bw / 2, bh, (x, y) => { const lit = (x - bx) / bw * -0.8 + (70 - y) / bh * 0.5 + vnoise(x / 5, y / 4, 1813) * 0.35; return lit > 0.45 ? 0xc8826a : lit > 0.15 ? 0xa0624e : lit > -0.15 ? 0x7a4840 : 0x5a3434; });
    }
    return { range, land, tents, scrub, awning, near };
  }
  // the line of people waiting, winding back from the awning across the plain
  const queueAt = (u) => [AWN[0] + 30 + u * 340, AWN[1] + 4 + Math.sin(u * 9) * 14 + u * 52];
  const RINGS = [[180, 140], [250, 214], [450, 120], [510, 214], [610, 160], [140, 226]];
  const FOLK = ['amram', 'jochebed', 'son', 'daughter', 'shem', 'wife', 'lot', 'milcah', 'nahor', 'bilhah', 'jabal', 'egyptwoman', 'japheth', 'leah'];
  function plain(f, s, A, t, v, n) {
    const cam = s.track('pcam', n <= 4 ? 200 : n <= 7 ? 160 : n === 12 ? 30 : n === 27 ? 200 : 110, n <= 5 ? 5 : 3);
    f.camera(cam);
    if (n === 12 || (n >= 21 && n <= 23)) D.overcast(f); else D.shine(f, n >= 17 && n <= 20 ? 120 : n === 27 ? 90 : 380, n >= 17 ? 30 : 16, { r: 10, halo: 60 });
    f.layer(A.P.range, 0.55, { x: -40, y: PH - 78 });
    f.layer(A.P.land, 1, { x: -40 });
    for (const b of A.P.scrub) D.place(f, b.L, b.x, b.y);
    for (const tn of A.P.tents) D.place(f, tn.L, tn.x, tn.y);
    const P = f.at(1);
    // the caravan from Midian: Jethro, Zipporah on a camel, her two sons (18:1-7)
    const come = s.track('come', n <= 1 ? 0 : n === 2 ? 0.45 : n === 3 ? 0.6 : n === 4 ? 0.75 : n === 5 ? 0.9 : 1, 5);
    const leave = s.track('leave', n === 27 ? 1 : 0, 9);
    const showCaravan = n <= 7 || n === 27;
    const cx = n === 27 ? lerp(560, 700, leave) : lerp(720, 560, come), cy = 132, moving = (n === 27 && leave < 0.98) || (n >= 2 && n <= 5 && v < 5);
    if (showCaravan && cx < 690) {
      const C = f.at(1, { reveal: n === 27 ? clamp((700 - cx) / 20, 0, 1) : 1 });
      D.creature(D.scaled(C, Math.round(cx), cy, 2), 'camel', Math.round(cx), cy, { dir: n === 27 ? 1 : -1, frame: moving ? t * 3 : 0 });
      D.person(D.scaled(C, Math.round(cx) + 2, cy - 18, 1), Math.round(cx) + 2, cy - 18, { who: 'zipporah', dir: n === 27 ? 1 : -1, pose: 'sit', smile: n >= 6 });
    }
    const at = {};
    const cdir = n === 27 ? 1 : -1;
    if (showCaravan) {
      at.reuel = { x: n === 7 ? 470 : n === 27 ? cx + 26 : cx - 22, y: cy + 6, dir: n === 7 ? -1 : cdir, hold: 'staff', hand: n === 6 ? [7, -14] : n === 7 ? [6, -10] : null };
      if (n >= 3 && n <= 7) at.gershom = { person: 'ishmael', x: n === 7 ? 500 : cx + 20, y: cy + 10, dir: -1 };
      if (n >= 4 && n <= 7) at.eliezer = { person: 'isaac', x: n === 7 ? 516 : cx + 34, y: cy + 4, dir: -1 };
    }
    if (n === 6) at.runner = { person: 'son', x: v < 0.6 ? 520 : 380, y: 150, dir: -1 };
    if (n === 7) at.moses = { x: 450, y: 140, dir: 1, pose: v > 1 && v < 3 ? 'kneel' : 'stand', look: 'down', hand: v >= 3 ? [6, -12] : null };
    // the evening meal before God (18:12): the altar fire, the elders round the cloth
    if (n === 12) {
      const ax = 250, ay = 150;
      P.rect(ax - 8, ay - 8, 16, 8, 0x8a7a68); P.rect(ax - 7, ay - 9, 14, 1, 0xb8a890);
      D.fire(f.at(1).as('fire'), t, ax, ay - 9, 5, 10, 1); f.light(ax, ay - 14, 120, 1, 1);
      P.rect(ax - 22, ay + 14, 44, 10, 0xe8dcc0);
      const seats = ['moses', 'reuel', 'aaron', 'nahor', 'lot', 'jabal', 'amram'];
      seats.forEach((who, i) => { const a = i / seats.length * Math.PI * 2 + 0.4, x = Math.round(ax + Math.cos(a) * 34), y = Math.round(ay + 20 + Math.sin(a) * 9); at[`e${i}`] = { person: who, x, y, dir: x < ax ? 1 : -1, pose: 'sit', hand: i === 1 ? [7, -10] : null, smile: true }; });
    }
    // judging: Moses under the awning, the people in a line (18:13-24), then in rings round their judges (18:25-26)
    const judging = n >= 13 && n <= 26, rings = s.track('rings', n >= 25 && !(n === 25 && v < 1) ? 1 : 0, 6);
    if (judging) {
      D.place(f, A.P.awning, AWN[0], AWN[1] + 4);
      const tired = n >= 17 && n <= 23;
      at.moses = { x: AWN[0], y: AWN[1], dir: 1, pose: n === 24 || n === 26 ? 'stand' : 'sit', look: tired && n !== 23 ? 'down' : n === 23 ? 'up' : 'ahead', hand: n === 15 || n === 16 ? [8, -10] : n === 26 ? [7, -12] : null };
      if (n >= 14 && n <= 24) at.reuel = { x: AWN[0] - 34, y: AWN[1] + 6, dir: 1, hold: 'staff', hand: { 14: [8, -12], 17: [7, -14], 19: [8, -12], 20: [9, -18], 21: [8, -14], 22: [8, -10] }[n] ?? null };
      if (n === 16) { at.d0 = { person: 'lot', x: AWN[0] + 26, y: AWN[1] + 4, dir: 1, hand: [8, -12] }; at.d1 = { person: 'nahor', x: AWN[0] + 52, y: AWN[1] + 6, dir: -1, hand: [8, -14] }; }
      if (n === 26) at.d1 = { person: 'nahor', x: AWN[0] + 24, y: AWN[1] + 4, dir: -1, hand: [6, -12] };
      const count = 38, picked = (i) => i % 7 === 3; // the able men, every seventh in the line
      const Q = f.at(1);
      for (let i = 0; i < count; i++) {
        const [qx, qy] = queueAt((i + 1.5) / count), g = i % RINGS.length, k = Math.floor(i / RINGS.length), judge = picked(i);
        const [rx, ry] = RINGS[g], ang = (k / 7) * Math.PI * 2, tx = judge ? rx : rx + Math.cos(ang) * 26, ty = judge ? ry : ry + Math.sin(ang) * 10;
        const x = Math.round(lerp(qx, tx, rings)), y = Math.round(lerp(qy, ty, rings)), going = rings > 0.02 && rings < 0.98;
        const step = n >= 21 && n <= 24 && judge;
        D.person(Q, x + (step ? -4 : 0), y, { who: FOLK[i % FOLK.length], figure: 'crowd', dir: rings > 0.5 ? (judge ? 1 : x < rx ? 1 : -1) : -1, pose: going ? 'walk' : judge && rings > 0.98 ? 'sit' : 'stand', frame: t * 4 + i,
          look: tired && !judge ? 'down' : 'ahead', hand: step && n === 21 ? [6, -12] : null, blink: (t + i) % 5 < 0.12 });
        if (step) f.light(x - 4, y - 14, 14, 0.4, 1);
      }
    }
    D.drawCast(f, s, A.pMem, at, { reuel: 720, gershom: 740, eliezer: 754, runner: 520, moses: 450, d0: AWN[0] + 26, d1: AWN[0] + 52, e0: 250, e1: 250, e2: 250, e3: 250, e4: 250, e5: 250, e6: 250 }, { walk: () => ({ pace: 30, max: 4 }), wind: 0.3 });
    f.layer(A.P.near, 1.2, { x: -60, y: 270 - 70 });
  }

  // ================================================================ in the tent (18:8-11)
  function paintTentInside(k) {
    const L = k.layer(480, 270);
    for (let x = 120; x < 480; x++) {
      const sag = Math.round(10 + Math.abs(Math.sin((x - 120) / 360 * Math.PI * 2)) * -8 + 8);
      for (let y = 0; y < 214; y++) {
        const roof = y < sag + 30, band = Math.floor((x - 120) / 14) % 4, warp = (x + Math.round(Math.sin(y / 6) * 1.5)) % 14;
        let c = roof ? 0x2a201e : band === 1 ? 0x4a3830 : band === 3 ? 0x5a4636 : 0x3a2c26;
        if (!roof && warp === 0) c = 0x6a5440;
        if (!roof && y % 3 === 0) c = mixc(c, 0x1a1414, 0.3);
        if (y >= sag + 28 && y <= sag + 31) c = 0xb8a078; // a woven band under the roof
        L.put(x, y, c);
      }
    }
    // the tent's edge, rolled up on the left: the evening plain and the mountain beyond
    for (let y = 0; y < 214; y++) for (let x = 112; x < 124; x++) L.put(x, y, x < 116 ? 0x6a5040 : 0x2a201e);
    D.paintRange(L, { ridge: (x) => (x < 112 ? 120 + Math.sin(x / 20) * 10 + vnoise(x / 8, 0, 1820) * 14 : 400), cols: [0xc87a5a, 0x9a5a48, 0x6e4040, 0x4a3034], foot: 0x8a6a5a, grain: 16, light: -1, seed: 1821 });
    for (let x = 0; x < 112; x++) for (let y = 174; y < 214; y++) L.put(x, y, mixc(0x9a8064, 0x7a6450, (y - 174) / 40));
    for (let y = 214; y < 270; y++) for (let x = 0; x < 480; x++) {
      const r = x > 60 && x < 460 && y > 222, edge = r && (y < 226 || y > 264 || x < 66 || x > 454), pat = r && ((Math.floor((x - 60) / 12) + Math.floor((y - 222) / 6)) % 2 === 0);
      L.put(x, y, !r ? 0x8a7458 : edge ? 0xd8b070 : pat ? 0xa8463a : 0x8a3430);
    }
    return L;
  }
  function tent(f, s, A, t, v, n) {
    f.camera(0);
    D.overcast(f);
    f.layer(A.inside, 1);
    const P = f.at(1);
    P.rect(258, 0, 3, 150, PAL.wood[3]); // the middle pole, and the lamp on it
    P.rect(250, 150, 18, 4, 0x8a6a4a);
    D.fire(P.as('lamp'), t, 259, 149, 2, 7, 1);
    f.light(259, 140, 200, 1.3, 1);
    const at = {
      moses: { x: 190, y: 252, dir: 1, scale: 3, pose: 'sit', hand: n === 8 ? [9, -6] : null, look: n === 8 ? 'ahead' : 'ahead', smile: n >= 9 },
      reuel: { x: 330, y: 252, dir: -1, scale: 3, pose: 'sit', smile: n >= 9, look: n === 11 ? 'up' : 'ahead', hand: n === 9 ? [7, -8] : n === 10 ? [6, -18] : n === 11 ? [5, -22] : null },
      zipporah: { x: 410, y: 240, dir: -1, scale: 3, smile: n >= 9, hand: n === 9 ? [5, -14] : null },
      gershom: { person: 'ishmael', x: 448, y: 246, dir: -1, scale: 3, look: n === 8 ? 'ahead' : 'ahead' },
    };
    if (n === 8 && v > 2.5) at.moses.hand = [6, -18];
    D.drawCast(f, s, A.tMem, at, { moses: 190, reuel: 330, zipporah: 410, gershom: 448 }, { wind: 0 });
  }

  D.scene({
    id: 'jethro',
    textArea: 'top',
    verses: {
      '18:1': 'Morning over the camp on the plain below the mount of God. Far off to the east, Jethro the priest of Midian has heard all that God has done.',
      '18:2': 'A camel comes across the plain from Midian: Jethro brings Zipporah, Moses’ wife, whom he had sent back.',
      '18:3': 'Beside her walks her son Gershom: I have been a stranger in a strange land.',
      '18:4': 'And the younger, Eliezer: the God of my father was my help, and delivered me from Pharaoh’s sword.',
      '18:5': 'They come into the wilderness, to the edge of the camp at the mount of God.',
      '18:6': 'Jethro sends word, and a runner goes in among the tents to Moses.',
      '18:7': 'Moses goes out to meet his father-in-law; he bows down and kisses him, and they ask after each other’s welfare.',
      '18:8': 'Lamplight in the tent. Moses tells Jethro all the LORD has done to Pharaoh, all the travail on the way, and how the LORD delivered them.',
      '18:9': 'Jethro rejoices for all the goodness the LORD has done for Israel; Zipporah smiles.',
      '18:10': 'Blessed be the LORD, who has delivered you out of the hand of the Egyptians and of Pharaoh.',
      '18:11': 'He lifts his hand: now I know that the LORD is greater than all gods.',
      '18:12': 'Evening on the plain: the burnt offering burns, and Aaron and the elders sit with Jethro to eat bread before God.',
      '18:13': 'The next morning Moses sits to judge the people under an awning, and a long line stands waiting across the plain.',
      '18:14': 'Midday, and the line no shorter. Jethro watches: why do you sit alone, and all the people stand by you from morning to evening?',
      '18:15': 'Moses: because the people come to me to enquire of God.',
      '18:16': 'Two men bring their quarrel; Moses judges between them and teaches them God’s statutes.',
      '18:17': 'The light goes gold. Jethro: the thing you are doing is not good.',
      '18:18': 'Moses bows his head; the line is still there. You will wear yourself out, and the people too; it is too heavy for you alone.',
      '18:19': 'Hearken to me, and God be with you: stand for the people before God, and bring their causes to him.',
      '18:20': 'Jethro points out over the plain: teach them the ordinances, and show them the way they must walk.',
      '18:21': 'Dusk. Choose able men who fear God, men of truth who hate a bribe: here and there one steps out of the line.',
      '18:22': 'Let them judge at all seasons: the great matters they bring to you, the small they judge themselves.',
      '18:23': 'Moses lifts his head: so you will endure, and the people will go home in peace.',
      '18:24': 'Moses listens to his father-in-law and rises to do all that he said.',
      '18:25': 'Morning: the line breaks up into rings across the plain, each round its own ruler of tens and fifties.',
      '18:26': 'They judge the people at all seasons; only the hard case comes to Moses.',
      '18:27': 'Moses lets his father-in-law go, and Jethro rides away east into his own land.',
    },

    setup(k) {
      return { P: paintPlain(k), pMem: {}, inside: paintTentInside(k), tMem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), where === 'plain' ? PH : 174, 3);
      f.haze = 0.09; f.wash = 0.6;
      (where === 'plain' ? plain : tent)(f, s, A, t, v, n);
      A.where = where;
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'tent') D.particles(t, 0.3, 5, (i, age, u) => f.add(250 + Math.sin(i * 3 + age) * 14, 140 - age * 12, 0.25 * (1 - u), 0.18 * (1 - u), 0.08 * (1 - u))); // smoke and motes over the lamp
      if (A.where === 'plain') D.haze(f, t, 60, 120, 0xe8d8c0, 0.12, 0.02);
    },
  });
})(globalThis.Diorama);
