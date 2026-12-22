// Leviticus 5:1-6:30. A great red arch stands over the green plain of the camp. Under it wrongs are done, confessed and paid
// back, and through it people go down to the altar; there the fire burns all night, and by the tent the priests eat their share.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp } = D;
  const smooth = (x) => { const u = clamp(x, 0, 1); return u * u * (3 - 2 * u); };
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.7), 0, cols.length - 1)];
  // Verses in one run: 5:1 is 1, 5:19 is 19, 6:1 is 20, 6:30 is 49.
  const count = (ref) => { const [c, v] = ref.split(':').map(Number); return c === 5 ? v : v + 19; };

  const placeOf = (n) => (n >= 33 ? 'court' : n >= 26 || (n >= 7 && n <= 13) ? 'altar' : 'arch');
  const skyOf = (n) => {
    if (n <= 4) return 'dawn';
    if (n <= 13) return 'morning';
    if (n === 17) return 'cloud';
    if (n <= 19) return 'noon';
    if (n <= 26) return 'honey';
    if (n === 27) return 'dusk';
    if (n <= 30) return 'night';
    if (n === 31) return 'firstlight';
    if (n === 32) return 'rose';
    if (n <= 38) return 'morning';
    if (n <= 42) return 'honey';
    if (n <= 46) return 'coral';
    return 'dusk';
  };
  const SKIES = {
    dawn: { cols: [0x4c5cac, 0x8c84c0, 0xe0a0b0, 0xfcc49c, 0xffe8b8], amb: [0.98, 0.88, 0.9] },
    morning: { cols: [0x2c80cc, 0x5cb0e0, 0x9cd8e8, 0xd4f0e0, 0xfcf8d0], amb: [1.06, 1.03, 0.94] },
    noon: { cols: [0x1c6cc4, 0x48a0dc, 0x8cd0ec, 0xc8ecec, 0xf4f8dc], amb: [1.08, 1.06, 0.98] },
    cloud: { cols: [0x506c94, 0x7890ac, 0xa0b4c0, 0xc4d0cc, 0xe0dcc4], amb: [0.76, 0.8, 0.9] },
    honey: { cols: [0x4470b8, 0x8ca8cc, 0xecc89c, 0xffd884, 0xfff0b0], amb: [1.1, 0.95, 0.76] },
    coral: { cols: [0x382c80, 0x844c90, 0xdc6878, 0xfc9864, 0xffd884], amb: [0.98, 0.8, 0.76] },
    dusk: { cols: [0x181c60, 0x44348c, 0x984c94, 0xe87478, 0xfcb878], amb: [0.76, 0.64, 0.8] },
    night: { cols: [0x060c30, 0x101c58, 0x203880, 0x3c5ca0, 0x6c8cbc], amb: [0.5, 0.55, 0.86] },
    firstlight: { cols: [0x142464, 0x384490, 0x7c68ac, 0xd888a4, 0xfcc09c], amb: [0.72, 0.68, 0.86] },
    rose: { cols: [0x4060b4, 0x8c88c8, 0xe8a0b0, 0xffc090, 0xffe8ac], amb: [0.98, 0.88, 0.88] },
  };

  const PRIEST = { cloth: [0xfffaf0, 0xe8e0d4, 0xb4acb0], turban: [0xfffaf0, 0xc8c0c4], scale: 2 };
  const SINNER = { person: 'lot', cloth: [0x7c8ce0, 0x4c5cb0, 0x303c7c], scale: 2 };
  const NEIGHBOUR = { person: 'boaz', cloth: [0xf8d478, 0xd8a040, 0x9c6c30], scale: 2 };
  const POOR = { person: 'jacob', cloth: [0xd89868, 0xac6c48, 0x744434], scale: 2 };
  const POORER = { person: 'ruth', cloth: [0xf0a0b0, 0xc46c88, 0x844460], scale: 2 };
  const PLAIN = { cloth: [0xa8b48c, 0x788860, 0x505c44] };

  // ---- things carried ----
  const doves = (P, x, y, dir) => {
    for (const [i, d] of [[0, -4], [1, 3]]) {
      P.rect(x + dir * 5 + d - 2, y - 4 - i, 6, 3, i ? 0xb08478 : 0x94707c);
      P.rect(x + dir * 5 + d + (dir > 0 ? 3 : -3), y - 6 - i, 2, 3, 0xc8a4a0);
      P.put(x + dir * 5 + d + (dir > 0 ? 5 : -4), y - 5 - i, 0xc47848);
      P.rect(x + dir * 5 + d - 1, y - 3 - i, 3, 1, 0x5c4450);
    }
  };
  const bowl = (P, x, y, dir) => {
    const cx = x + dir * 7;
    for (let j = 0; j < 6; j++) for (let d = j - 9; d <= 9 - j; d++) P.put(cx + d, y + j, j ? pick([0xd8944e, 0xa8663a, 0x784430, 0x543028], (d + 9) / 8 + j / 4, d + 9, j) : 0xffd08a);
    for (let j = 1; j < 5; j++) P.rect(cx - 8 + j * 2, y - j, 17 - j * 4, 1, j > 2 ? 0xffffff : 0xf0e0c8);
  };
  const bread = (P, x, y, dir) => {
    const cx = x + dir * 4;
    P.rect(cx - 5, y - 3, 11, 1, 0xffe8b8);
    P.rect(cx - 6, y - 2, 13, 2, 0xe0a860);
    P.rect(cx - 5, y, 11, 1, 0x8c5430);
  };
  const scales = (P, x, y, dir) => {
    const cx = x + dir * 11;
    P.rect(cx - 12, y - 6, 25, 2, 0x7c4028);
    P.rect(cx, y - 10, 2, 5, 0x5c3024);
    for (const d of [-12, 12]) {
      for (let j = 0; j < 9; j++) for (const e of [-1, 1]) P.put(cx + d + Math.round(e * j * 0.45), y - 4 + j, 0x5c3024);
      P.rect(cx + d - 5, y + 5, 11, 2, 0xa85c30);
      P.rect(cx + d - 3, y + 7, 7, 1, 0x5c3024);
      P.rect(cx + d - 2, y + 2, 5, 3, d * dir > 0 ? 0xffffff : 0x4c4450);
    }
  };
  // Five pieces of silver on a flat stone, and the fifth part added to them.
  function drawSilver(P, x, y, five, more) {
    for (let j = 0; j < 17; j++) {
      const half = j < 5 ? 25 + j : 29 - Math.floor((j - 5) / 5);
      for (let d = -half; d <= half; d++) {
        const tone = j < 5 ? 2 + (d > half - 3 ? 1 : 0) : 0.4 + (d + half) / half * 0.9 + (vnoise((d + 60) / 6, j / 3, 713) - 0.5) * 1.6;
        P.put(x + d, y - 17 + j, pick([0xf0dcd0, 0xc4a8a4, 0x8c7078, 0x5c4858, 0x443448], j < 5 ? tone + 1 : tone, d + 60, j));
      }
    }
    for (let i = 0; i < 6; i++) {
      const show = i < 5 ? clamp(five * 5 - i, 0, 1) : more;
      if (show <= 0) continue;
      const px = x - 23 + i * 7 + (i === 5 ? 6 : 0), py = y - 17 - Math.round((1 - show) * 12);
      P.rect(px, py, 5, 2, 0xffffff);
      P.rect(px, py + 2, 5, 1, 0xa8b4d4);
    }
  }

  // ---- the arch ----
  const GROUND = 208;
  const RUST = [0xffc890, 0xe89868, 0xc46c50, 0x944844, 0x64303c, 0x40202f];
  const crest = (x) => {
    const mesa = 50 + Math.sin(x / 47) * 5 + Math.max(0, x - 300) ** 1.5 * 0.022 - Math.max(0, 130 - x) * 0.16;
    return mesa + Math.max(0, x - 424) ** 1.45 * 0.9 + (vnoise(x / 15, 2, 701) - 0.5) * 9 + (vnoise(x / 4, 5, 702) - 0.5) * 3;
  };
  const opening = (x, y) => {
    const dx = (x - 262 - (215 - y) * 0.1) / 120, dy = (218 - y) / 122;
    return Math.pow(Math.abs(dx), 2.3) + Math.pow(Math.max(0, dy), 2.3) + (vnoise(x / 17, y / 15, 703) - 0.5) * 0.2;
  };
  function paintArch(k) {
    const L = k.layer(580, 270);
    for (let i = 0; i < 580; i++) {
      const x = i - 50, top = crest(x), foot = GROUND + 9 + (vnoise(x / 11, 4, 708) - 0.5) * 12 + (vnoise(x / 3, 6, 709) - 0.5) * 4;
      for (let y = Math.max(0, Math.round(top)); y < foot; y++) {
        const r = opening(x, y);
        if (r < 1) continue;
        // beds of rock, bent a little, with dark stains running down from the crest
        const bed = y + Math.sin(x / 60) * 7 + (vnoise(x / 30, y / 30, 704) - 0.5) * 10;
        const band = vnoise(3, bed / 9, 705) - 0.5, seam = D.mod(bed, 23) < 1.3 ? 1 : 0;
        const stain = Math.max(0, vnoise(x / 7, y / 90, 706) - 0.56) * 5 * clamp(1.2 - (y - top) / 90, 0, 1);
        let tone = 1.3 + band * 2.2 + seam + stain + (vnoise(x / 10, y / 14, 707) - 0.5) * 1.5 + clamp((x - 330) / 160, 0, 1) * 0.9;
        if (y - top < 4) tone = 0.2 + (y - top) * 0.25;
        // the thickness of the rock round the opening: dark overhead and on the left, lit on the right
        if (r < 1.34) {
          const lit = clamp((x - 300) / 40, 0, 1) * clamp((y - 112) / 46, 0, 1);
          tone = (0.1 + (r - 1) * 3 + band) * lit + (3.9 + band * 1.4 - (r - 1) * 2) * (1 - lit);
        }
        // the wall stands in buttresses, each with its lit and its shaded side
        else tone += Math.sin(x / 13 + Math.sin(y / 40) * 0.8 + vnoise(x / 40, 1, 711) * 5) * 0.55;
        tone += clamp((y - foot + 12) / 12, 0, 1) * 0.9;
        L.put(i, y, pick(RUST, tone, x, y));
      }
    }
    // fallen boulders along its foot
    for (let i = 0; i < 17; i++) {
      const cx = Math.round(i < 10 ? h2(i, 76) * 190 : 440 + h2(i, 76) * 70), rx = 5 + h2(i, 77) * 9, ry = rx * 0.7, base = GROUND + 10 + h2(i, 78) * 7;
      for (let y = -Math.ceil(ry); y <= 0; y++) for (let x = -Math.ceil(rx); x <= rx; x++) {
        if ((x / rx) ** 2 + (y / ry) ** 2 + (vnoise((cx + x) / 4, y / 3, 712) - 0.5) * 0.5 > 1) continue;
        L.put(cx + x, Math.round(base + y), pick(RUST, 1.6 + (x / rx) * 1.2 + (y / ry) * 1.1 + 0.6, x, y));
      }
    }
    // green things rooted in its ledges
    for (let i = 0; i < 46; i++) {
      const x = Math.round(h2(i, 71) * 560), wx = x - 50, y = Math.round(crest(wx) + (h2(i, 72) < 0.6 ? 1 : 20 + h2(i, 73) * 110));
      if (y > GROUND || opening(wx, y) < 1.3) continue;
      for (let j = 0; j < 14; j++) L.put(x + Math.round((h2(i * 20 + j, 74) - 0.5) * 11), y - Math.round(h2(i * 20 + j, 75) * 5), [0xb0c868, 0x789848, 0x486834][j % 3]);
    }
    return L;
  }
  const archPath = (x, y) => Math.abs(x - 50 - 262 - Math.sin((y - GROUND) / 17) * 16) < 15 + (y - GROUND) * 0.75 + (vnoise(x / 9, y / 5, 720) - 0.5) * 14;
  function paintArchPlace(k) {
    const range = k.layer(620, 150), vale = k.layer(620, 130), land = k.layer(580, 270);
    D.paintRange(range, { ridge: D.ridge(731, 74, 58, 105, 0.45), cols: [0xf0ecf4, 0xb8c4e0, 0x8ca0cc, 0x7088b4], foot: 0xd4e4d4, grain: 26, light: -1, snow: 16, seed: 731 });
    D.paintLand(vale, {
      line: (x) => 12 + Math.sin(x / 70) * 5, bottom: 130, seed: 732,
      cols: (x, y) => (vnoise(x / 50, y / 11, 733) > 0.6 ? [0xe8dc90, 0xccc874, 0xa4b05c, 0x80984c] : [0xbcd890, 0x98c070, 0x74a454, 0x588c48, 0x40703c]),
      marks: [['grass', 9, [0xe0ec9c, 0x90b85c, 0x4c7c40]]],
    });
    const shade = (x, y) => [[118, 62], [428, 64]].some(([cx, half]) => Math.hypot((x - 50 - cx) / half, (y - 218) / 15) + (vnoise(x / 8, y / 4, 737) - 0.5) * 0.5 < 1);
    D.paintLand(land, {
      line: (x) => GROUND + Math.sin(x / 42) * 3 - clamp((90 - x) / 90, 0, 1) * 6, seed: 734,
      cols: (x, y) => (shade(x, y) ? [0x688850, 0x507444, 0x3c5c3c, 0x2c4834] : vnoise(x / 40, y / 12, 735) > 0.64 ? [0xe8b47c, 0xcc8c60, 0xa86c50] : [0xb8d070, 0x90b454, 0x6c9444, 0x50783c, 0x385c34]),
      over: (x, y) => (archPath(x, y) ? pick([0xffe0ac, 0xf0bc88, 0xd49870], 0.5 + (vnoise(x / 11, y / 4, 736) - 0.5) * 3, x, y) : undefined),
      marks: [['grass', 17, [0xe4f090, 0x9cc058, 0x487438]], ['stone', 0.5, [0xf8c09c, 0xc07c64, 0x784848]], ['grass', 3, [0xfff0f4, 0xf08ca4, 0x984c6c]]],
    });
    const tents = [0, 1, 2].map((i) => D.paintTent(k, { w: 20 + i * 3, h: 11 + i, poles: 2, cols: [[0xa8786c, 0x74504c, 0x4c343c], [0xe8c494, 0xb88c68, 0x7c5c50], [0x78747c, 0x504c5c, 0x34303f]][i] }));
    return { range, vale, land, rock: paintArch(k), tents, tent: D.paintTabernacle(k, 0.27), palm: D.paintPlant(k, 'date', 41, 0.34), bush: D.paintPlant(k, 'broom', 42, 1), oak: D.paintPlant(k, 'acacia', 43, 0.3) };
  }

  function arch(f, s, A, t, v, n) {
    const C = A.arch, P = f.at(1), voiced = n === 14 || n === 20;
    f.camera(s.track('camA', n <= 1 ? -12 : n === 3 ? -20 : n === 6 || n === 18 || n === 19 || n === 25 ? 14 : 0, 4));
    if (n === 17) D.overcast(f);
    else D.shine(f, n <= 6 ? 226 : 300, n <= 4 ? 126 : 112, { r: 9, halo: 90 });
    f.layer(C.range, 0.35, { x: -60, y: 52 });
    f.layer(C.vale, 0.6, { x: -60, y: 136 });
    const Q = f.at(0.6);
    for (let i = 0; i < 15; i++) D.place(f, C.tents[i % 3], 150 + i * 16 + Math.round(h2(i, 81) * 8), 158 + Math.round(h2(i, 82) * 34), 0.6);
    D.place(f, C.palm, 184, 166, 0.6);
    D.place(f, C.oak, 318, 172, 0.6);
    D.place(f, C.tent, 252, 180, 0.6);
    D.drawCloud(Q, t, 252, 147, 22, 11, 0);
    D.flock(P, t, 5, 88, 0x5c6484);
    f.layer(C.land, 1, { x: -50 });
    f.layer(C.rock, 1, { x: -50 });
    D.place(f, C.bush, 60, 232);
    D.place(f, C.bush, 438, 228);
    D.windGrass(P, t, [0, 480, 214, 266], [0xf0f8a8, 0x9cc058], { count: 90, seed: 63, on: (x, y) => !archPath(x + 50, y) });

    if (n === 15 || n === 16 || n === 24) drawSilver(P, 238, 254, n === 15 ? 0 : smooth((v - 0.5) / 2.5), n === 15 ? 0 : smooth((v - 3) / 0.8));

    const cast = {};
    const asked = n === 1 || n === 4;
    if (asked || n >= 2 && n <= 5) {
      cast.man = { ...SINNER, y: 246, ...[
        { x: 176, dir: v > 1.6 ? -1 : 1, look: v > 1.6 ? 'down' : 'ahead' },
        { x: v > 0.5 ? 316 : 176, dir: 1, look: 'ahead', hand: v > 3 ? [8, -7] : null },
        { x: 150, dir: -1, pose: v > 2.5 ? 'kneel' : 'stand', look: 'down', hand: v > 2.5 ? [9, -7] : null },
        { x: 206, dir: 1, look: 'up', hand: v > 1 ? [6, -25] : null },
        { x: 246, dir: 1, pose: v > 1.2 ? 'kneel' : 'stand', look: 'down', hand: v > 2 ? [4, -13] : null },
      ][n - 1] };
    }
    if (asked) {
      cast.judge = { ...NEIGHBOUR, person: 'reuel', old: true, x: 280, y: 244, dir: -1, hand: v > 0.6 && v < 4 ? [8, -16] : null };
      cast.other = { ...NEIGHBOUR, x: 316, y: 248, dir: -1, look: n === 4 ? 'up' : 'ahead' };
    }
    if (n === 3) cast.sick = { person: 'laban', cloth: [0xe0d0b8, 0xb09c8c, 0x786870], x: 108, y: 247, dir: 1, pose: 'lie', scale: 2 };
    if (n === 6) cast.bringer = { ...SINNER, x: v > 0.5 ? 288 : 200, y: 244, dir: 1, look: v > 3 ? 'down' : 'ahead', hand: [7, -8] };
    if (voiced) cast[n === 14 ? 'moses' : 'moses2'] = { person: 'moses', x: v > 0.5 ? 262 : 236, y: 238, dir: 1, scale: 2, look: 'up', hold: 'staff' };
    if (n === 15 || n === 16) {
      cast.payer = { ...SINNER, x: 196, y: 248, dir: 1, look: n === 16 ? 'down' : 'ahead', hand: n === 16 && v > 0.5 ? [10, -9] : null };
      cast.weigher = { ...PRIEST, person: 'eleazar', x: 284, y: 247, dir: -1, look: 'down', ...(n === 15 ? { held: scales, hand: [8, -17] } : { hand: v > 3.6 ? [9, -13] : null }) };
    }
    if (n === 17) cast.unsure = { ...SINNER, x: 250, y: 244, dir: v > 3 ? -1 : 1, look: v > 1.4 ? 'down' : 'ahead', hand: v > 1.8 ? [4, -19] : null };
    if (n === 18) cast.leader = { ...SINNER, x: v > 0.5 ? 300 : 206, y: 242, dir: 1, hand: [7, -9] };
    if (n === 19) cast.gone = { ...SINNER, scale: 1, x: v > 0.5 ? 296 : 240, y: 217, dir: 1 };
    if (n >= 21 && n <= 24) {
      cast.keeper = { ...SINNER, y: 246, ...[
        { x: v > 3 ? 160 : 212, dir: v > 3 ? -1 : 1, hold: v > 1.2 ? 'jar' : null },
        { x: 176, dir: 1, look: 'ahead', hand: v > 1 ? [6, -25] : null },
        { x: v > 0.5 ? 232 : 176, dir: 1, look: 'down', hold: v < 3 ? 'jar' : null, hand: v > 3 ? [8, -10] : null },
        { x: 192, dir: 1, look: 'down', hand: v > 0.5 && v < 4.5 ? [10, -9] : null },
      ][n - 21] };
      cast.owner = { ...NEIGHBOUR, y: 247, x: n === 21 ? 246 : n === 22 ? 336 : 280, dir: -1, look: n === 21 && v > 3 ? 'down' : 'ahead',
        hold: n === 23 && v > 3 ? 'jar' : null, hand: n === 21 && v > 1.2 ? [8, -13] : n === 24 && v > 4 ? [9, -16] : null, smile: n === 24 };
    }
    if (n === 25) cast.last = { ...SINNER, x: v > 0.5 ? 304 : 214, y: 242, dir: 1, hand: [7, -9], look: 'up' };

    // a beast walks a little ahead of whoever leads it
    const beast = (key, kind, x, from, y, o) => {
      const w = D.walk(s, A.mem, key, v > 0.5 ? x : from, { pace: 26, max: 4 });
      D.drawBeast(f, A.beasts[kind], Math.round(w.x), y, { dir: 1, pose: w.walking ? D.gait(t, true) : 'stand', name: 'offering', ...o });
    };
    if (n === 2) D.drawBeast(f, A.beasts.dead, 352, 247, { dir: -1, pose: 'down', name: 'carcase' });
    if (n === 6) beast('lamb6', 'lamb', 324, 236, 248);
    if (n === 15 || n === 16) D.drawBeast(f, A.beasts.ram, 146, 250, { dir: 1, pose: Math.sin(t * 0.5) > 0.5 ? 'graze' : 'stand', name: 'ram' });
    if (n === 18) beast('ram18', 'ram', 348, 254, 247);
    if (n === 19) beast('ram19', 'lamb', 316, 260, 219);
    if (n === 22 || n === 23) beast('lost', 'lamb', n === 22 ? 130 : 206, n === 22 ? 112 : 130, 252, { name: 'lost' });
    if (n === 24) D.drawBeast(f, A.beasts.lamb, 322, 252, { dir: -1, pose: 'graze', name: 'lost' });
    if (n === 25) beast('ram25', 'ram', 352, 262, 247);

    D.drawCast(f, s, A.mem, cast, { man: 176, judge: 280, other: 316, sick: 108, bringer: 200, moses: 236, moses2: 236, payer: 190, weigher: 290, unsure: 250, leader: 206, gone: 240, keeper: 212, owner: 246, last: 214 },
      { walk: () => ({ pace: 32, max: 5 }), wind: 0.6 });
    const glow = s.track('voiceA', voiced && v > 0.5 ? 1 : n === 5 ? 0.45 : 0, 2);
    if (glow > 0.02) f.light(262, 190, 130, glow * 0.9, 1);
    A.beam = glow;
  }

  // ---- the altar and its fire ----
  const ALTAR = 296, FOOT = 238;
  function paintWood(k) {
    const L = k.layer(110, 62), rows = 6;
    for (let r = 0; r < rows; r++) for (let i = 0; i < 9 - r; i++) {
      if (r > 3 && h2(i, r + 93) > 0.72) continue;
      const cx = 9 + i * 11 + r * 5.5 + (h2(i, r + 94) - 0.5) * 4, cy = 55 - r * 8.6 + (h2(i, r + 95) - 0.5) * 2, rad = 4 + h2(i, r + 91) * 2.6;
      for (let y = -6; y <= 6; y++) for (let x = -6; x <= 6; x++) {
        const d = Math.hypot(x, y);
        if (d > rad) continue;
        const ring = Math.floor(d + vnoise(x / 3, y / 3, i * 9 + r) * 1.3) % 2;
        const c = d > rad - 1.3 ? (x + y < 0 ? 0xa47850 : 0x4c3028) : [0xf4cc94, 0xd09c68, 0xa87048][clamp(ring + (x + y > 3 ? 1 : 0), 0, 2)];
        L.put(Math.round(cx + x), Math.round(cy + y), c);
      }
    }
    return L;
  }
  function paintAltarPlace(k) {
    const peak = k.layer(600, 190), hills = k.layer(600, 80), land = k.layer(580, 270);
    // one bare mountain, its summit left of the altar, falling away on both sides
    const ridge = (x) => 16 + Math.abs(x - 232) * 0.44 + (x > 232 ? 12 * Math.sin((x - 232) / 34) ** 2 : 8 * Math.sin((x - 232) / 27) ** 2) + (vnoise(x / 13, 1, 741) - 0.5) * 15 + (vnoise(x / 4, 2, 742) - 0.5) * 5;
    D.paintRange(peak, { ridge: (x) => Math.min(150, ridge(x)), cols: [0xf8b898, 0xd08078, 0x985868, 0x643c5c], foot: 0x98a478, grain: 20, light: -1, seed: 743 });
    D.paintRange(hills, { ridge: D.ridge(744, 26, 16, 80, 0.3), cols: [0xb0cc7c, 0x84ac64, 0x5c8858, 0x446c50], foot: 0x9cbc74, grain: 16, light: -1, seed: 744 });
    D.paintLand(land, {
      line: () => 186, seed: 745,
      cols: (x, y) => (vnoise(x / 46, y / 11, 746) > 0.58 ? [0xf0c890, 0xd8a474, 0xb48060, 0x8c6050] : [0xb0cc70, 0x8cb058, 0x6c9448, 0x507840, 0x3c6038]),
      marks: [['grass', 15, [0xe0ec94, 0x94b858, 0x487040]], ['grass', 1.6, [0xfff4c0, 0xf4c850, 0x9c7c38]], ['stone', 0.5, [0xf8dcc0, 0xc09884, 0x786060]]],
    });
    D.paintHangings(land, 0, 580, 192, 30, 29);
    const tents = [0, 1, 2].map((i) => D.paintTent(k, { w: 50 + i * 8, h: 24 + i * 3, poles: 3, cols: [[0xb07c6c, 0x7c5048, 0x50343c], [0xe8c494, 0xb88c68, 0x7c5c50], [0x807888, 0x545064, 0x383444]][i] }));
    return { peak, hills, land, tents, wood: paintWood(k), altar: D.paintAltar(k, 88), ash: D.paintAshHeap(k), palm: D.paintPlant(k, 'date', 51, 0.8) };
  }

  function altar(f, s, A, t, v, n) {
    const C = A.altar, P = f.at(1), sky = skyOf(n), dark = s.track('darkB', n >= 28 && n <= 30 ? 1 : n === 31 ? 0.4 : n === 27 ? 0.3 : 0, 3);
    f.camera(s.track('camB', n >= 28 && n <= 30 ? 10 : n === 11 ? -8 : 0, 5));
    if (dark > 0.05) { D.overcast(f); D.drawStars(f, t, A.stars, dark); } else if (sky === 'rose') D.shine(f, 420, 132, { r: 11, halo: 140 });
    else D.shine(f, 96, 66, { r: 10, halo: 110 });
    f.layer(C.peak, 0.3, { x: -50, y: 34 });
    f.layer(C.hills, 0.5, { x: -50, y: 132 });
    for (const [x, y, i] of [[34, 172, 0], [98, 168, 2], [158, 173, 1], [226, 169, 0], [368, 170, 2], [430, 174, 1], [486, 169, 0]]) D.place(f, C.tents[i], x, y);
    D.place(f, C.palm, 128, 176);
    D.place(f, C.palm, 462, 178);
    f.layer(C.land, 1, { x: -50 });
    D.windGrass(P, t, [0, 480, 200, 266], [0xf0f8a8, 0x94b858], { count: 80, seed: 65 });
    D.place(f, C.wood, 62, 226);

    const high = { 7: 0.3, 8: 0.3, 9: 0.35, 10: v > 1.2 ? 1.2 : 0.4, 11: 0.4, 12: v > 2 ? 1.2 : 0.4, 13: 0.55, 26: v > 1 ? 1.3 : 0.4, 27: 0.8, 28: 1.25, 29: 0.8, 30: 0.8, 31: v > 2.5 ? 1.4 : 0.6, 32: 1.9 }[n];
    const blaze = s.track('blazeB', high, 2);
    A.smoke = [...D.drawAltar(f, t, C.altar, ALTAR, FOOT, blaze), Math.min(1, blaze * 0.7)];
    if (dark > 0.1) f.light(ALTAR, 170, 230, 0.55 * dark + Math.sin(t * 5) * 0.03, 1);
    const stain = s.track('stain', n >= 9 && n <= 10 ? 1 : 0, 1.5);
    for (let i = 0; i < 16 * stain; i++) P.rect(ALTAR - 40 + Math.round(h2(i, 95) * 14), FOOT - 28 + Math.round(h2(i, 96) * 26), 1, 2, 0xb02c38);
    const ashes = s.track('ashes', n === 29 && v > 2 ? 1 : 0, 1.5);
    if (ashes > 0.02) for (let i = 0; i < 260 * ashes; i++) {
      const u = h2(i, 97) - 0.5, up = h2(i, 98) * (1 - Math.abs(u) * 2) * 15;
      P.rect(ALTAR + 74 + Math.round(u * 44), FOOT + 6 - Math.round(up), 2, 1, [0xe4dce4, 0xb4acb8, 0x847c8c][i % 3]);
    }

    const cast = {}, tend = { ...PRIEST, person: 'eleazar', y: FOOT + 2 };
    if (n >= 7 && n <= 10) {
      cast.poor = { ...POOR, y: 248, x: n === 7 ? (v > 0.5 ? 178 : 126) : n === 8 ? 196 : 168, dir: 1, look: n === 10 && v > 1.5 ? 'up' : n === 9 ? 'down' : 'ahead',
        ...(n === 7 || (n === 8 && v < 2) ? { held: doves } : {}), pose: n === 9 ? 'kneel' : 'stand', smile: n === 10 };
      cast.priest = { ...tend, x: n === 7 ? 236 : n === 8 ? 226 : 240, dir: n >= 9 || (n === 8 && v > 3.4) ? 1 : -1, ...(n === 8 && v >= 2 ? { held: doves } : {}),
        look: n === 10 ? 'up' : 'ahead', hand: n === 9 && v > 0.8 ? [8, -12] : n === 10 ? [8, -23] : n === 8 ? undefined : null };
    }
    if (n >= 11 && n <= 13) {
      cast.poorer = { ...POORER, y: 248, x: n === 11 ? (v > 0.5 ? 180 : 126) : n === 12 ? 172 : v > 2 ? 142 : 172, dir: 1, ...(n === 11 ? { held: bowl } : {}), look: n === 12 && v > 2 ? 'up' : 'ahead', smile: n === 13 };
      cast.priest = { ...tend, x: n === 11 ? 238 : 240, dir: n === 12 ? 1 : -1, ...(n === 13 ? { held: bowl } : {}), hand: n === 12 && v > 0.8 ? [8, -24] : undefined, look: n === 12 ? 'up' : 'ahead' };
    }
    if (n === 26) {
      cast.priest = { ...tend, x: 372, dir: -1, hand: [8, -23], look: 'up' };
      cast.forgiven = { ...SINNER, x: 196, y: 248, dir: 1, pose: v < 3 ? 'kneel' : 'stand', look: v < 3 ? 'down' : 'up', smile: v > 3 };
    }
    if (n === 27) {
      cast.moses = { x: 178, y: 246, dir: v > 3 ? 1 : -1, scale: 2, look: v > 3 ? 'ahead' : 'up', hold: 'staff' };
      cast.aaron = { ...PRIEST, x: 220, y: 243, dir: -1, look: 'ahead' };
    }
    if (n === 28) {
      cast.watch = { ...tend, x: 214, y: 246, dir: 1, pose: 'sit', look: v > 3 ? 'up' : 'ahead' };
      cast.watch2 = { ...tend, person: 'japheth', x: 384, y: 247, dir: -1, look: v > 2 ? 'up' : 'ahead' };
    }
    if (n === 29) cast.sweeper = { ...tend, x: 398, y: 242, dir: -1, pose: v > 0.8 ? 'work' : 'stand', look: 'down' };
    if (n === 30) cast.carrier = { ...PLAIN, person: 'eleazar', scale: 2, x: v > 1 ? 156 : 236, y: 247, dir: -1, held: (Q, x, y, dir) => bowl(Q, x, y, dir) };
    if (n === 31) cast.stoker = { ...tend, x: v < 2 ? 200 : 238, y: 241, dir: 1, hold: v < 3.4 ? 'wood' : null, hand: v > 3.4 ? [8, -23] : null, look: v > 3.4 ? 'up' : 'ahead' };
    D.drawCast(f, s, A.mem, cast, { poor: 126, poorer: 126, priest: 236, forgiven: 196, moses: 178, aaron: 220, watch: 214, watch2: 384, sweeper: 398, carrier: 236, stoker: 120 }, { walk: () => ({ pace: 30, max: 4 }), wind: 0.4 });
    if (n === 29) f.light(380, 222, 70, 0.55, 1);
    if (n === 30) f.light(v > 1 ? 170 : 230, 220, 80, 0.6, 1);
    const voice = s.track('voiceB', n === 27 && v > 0.5 ? 1 : 0, 2);
    if (voice > 0.02) f.light(188, 190, 80, voice * 0.8, 1);
  }

  // ---- the holy place of the court, beside the tent ----
  function paintCourtPlace(k) {
    const range = k.layer(600, 120), hills = k.layer(600, 70), land = k.layer(580, 270);
    D.paintRange(range, { ridge: D.ridge(761, 52, 40, 88, 0.4), cols: [0xf4c4b4, 0xc89098, 0x986c8c, 0x74547c], foot: 0xd0c8a8, grain: 22, light: 1, seed: 761 });
    D.paintRange(hills, { ridge: D.ridge(762, 26, 18, 70, 0.3), cols: [0xc4d47c, 0x94b464, 0x688c54, 0x4c7050], foot: 0xa8c070, grain: 16, light: 1, seed: 762 });
    D.paintLand(land, {
      line: () => 190, seed: 763,
      cols: (x, y) => (vnoise(x / 54, y / 10, 764) + (y - 226) / 130 > 0.62 ? [0xb8cc6c, 0x8cac50, 0x688c44, 0x4c703c] : [0xf8c898, 0xe0a078, 0xbc7c60, 0x905850]),
      marks: [['grass', 11, [0xe8ec90, 0x9cb454, 0x4c6c3c]], ['stone', 0.7, [0xffe4c4, 0xcc9c80, 0x84605c]]],
    });
    D.paintHangings(land, 300, 580, 196, 34, 31);
    return { range, hills, land, tent: D.paintTabernacle(k, 1.3), altar: D.paintAltar(k, 74), acacia: D.paintPlant(k, 'acacia', 52, 0.9) };
  }
  // A clay pot, then its pieces on the ground.
  function drawPot(P, x, y, broken) {
    const CLAY = [0xffc490, 0xe07c48, 0x6c2c28];
    P.shadow(x, y, 20, 6);
    if (broken < 0.5) {
      for (let j = 0; j < 22; j++) { const half = Math.round(j < 4 ? 6 : 6 + Math.sin(((j - 3) / 19) * Math.PI) * 6); for (let d = -half; d <= half; d++) P.put(x + d, y - 22 + j, CLAY[d < -half / 3 ? 0 : d < half / 2 ? 1 : 2]); }
      return;
    }
    for (let i = 0; i < 6; i++) {
      const px = x - 21 + i * 8, tall = 5 + Math.floor(h2(i, 88) * 7), lean = i % 2 ? 0.6 : -0.5;
      for (let j = 0; j < tall; j++) P.rect(px + Math.round(j * lean), y - j - (i % 3), Math.max(2, 9 - j), 1, CLAY[j > tall - 3 ? 0 : i % 2 ? 1 : 2]);
    }
  }
  function drawBasin(P, t, x, y) {
    for (let j = 0; j < 16; j++) {
      const half = Math.round(27 - (j / 15) ** 2 * 13);
      for (let d = -half; d <= half; d++) P.put(x + d, y - 16 + j, j < 1 ? 0xffd08a : [0xd8944e, 0xa8663a, 0x784430][clamp(Math.floor(0.6 + d / half + j / 9 + bayer(x + d, j)), 0, 2)]);
    }
    for (let d = -24; d <= 24; d++) for (const j of [16, 15]) P.put(x + d, y - j, Math.sin(d * 0.7 + t * 4 + j) > 0.4 ? 0xe8fcff : 0x68b4cc);
  }

  function court(f, s, A, t, v, n) {
    const C = A.court, P = f.at(1), sky = skyOf(n), late = s.track('late', sky === 'dusk' ? 1 : sky === 'coral' ? 0.35 : 0, 4);
    f.camera(s.track('camC', n <= 34 || n === 42 || n === 44 || n === 49 ? 34 : n === 38 || n === 41 || n === 43 ? 16 : 0, 4));
    if (sky === 'dusk') { D.overcast(f); D.drawStars(f, t, A.stars, late * 0.6); } else D.shine(f, 398, sky === 'morning' ? 78 : sky === 'honey' ? 104 : 128, { r: 11, halo: 140 });
    f.layer(C.range, 0.3, { x: -50, y: 92 });
    f.layer(C.hills, 0.5, { x: -50, y: 138 });
    D.flock(P, t, 6, 74, 0x54486c);
    D.place(f, C.acacia, 476, 178);
    f.layer(C.land, 1, { x: -50 });
    D.place(f, C.tent, 92, 214);
    D.windGrass(P, t, [0, 520, 226, 266], [0xf0f0a0, 0x9cb454], { count: 70, seed: 66 });
    const lift = { 34: v > 1.6 ? 1.2 : 0.4, 42: v > 1.2 ? 1.5 : 0.5, 49: v > 1 ? 1.5 : 0.6 }[n] ?? 0.45, blaze = s.track('blazeC', lift, 2);
    A.smoke = [...D.drawAltar(f, t, C.altar, 418, 230, blaze), Math.min(1, blaze * 0.7)];

    const cast = {}, son = (person, o) => ({ ...PRIEST, person, y: 248, ...o });
    const eating = [35, 36, 37, 45, 48].includes(n);
    if (n === 33 || n === 34) {
      cast.bearer = son('eleazar', { x: n === 33 && v < 0.5 ? 296 : 356, y: 240, dir: 1, ...(n === 33 || v < 1 ? { held: bowl } : { hand: [8, -24] }), look: n === 34 ? 'up' : 'ahead' });
      cast.second = son('japheth', { x: 300, y: 246, dir: 1 });
    }
    if (eating) {
      const bite = (i) => (Math.sin(t * 0.9 + i * 2.1) > 0.1 ? [6, -14] : [7, -8]);
      cast.eatA = son('aaron', { x: 116, y: 244, dir: 1, pose: 'sit', held: bread, hand: bite(0), old: true });
      cast.eatB = son('eleazar', { x: 214, y: 246, dir: -1, pose: 'sit', held: bread, hand: n === 36 && v > 1 ? [9, -13] : bite(1) });
      if (n !== 45) cast.eatC = son('japheth', { x: 160, y: 256, dir: n === 37 && v > 2 ? -1 : 1, pose: 'sit', held: bread, hand: bite(2) });
      if (n === 37 || n === 48) cast.eatD = son('seth', { x: n === 37 && v < 0.5 ? 296 : 254, y: 254, dir: -1, pose: n === 37 && v < 3 ? 'stand' : 'sit', held: bread, hand: bite(3) });
    }
    if (n === 38 || n === 43) cast[n === 38 ? 'hear' : 'hear2'] = { person: 'moses', x: v > 0.5 ? 268 : 232, y: 244, scale: 2, dir: 1, look: 'up', hold: 'staff' };
    if (n >= 39 && n <= 42) {
      cast.high = son('aaron', { old: true, x: n === 39 ? (v > 0.5 ? 240 : 180) : n === 40 ? 206 : 250, y: 246, dir: 1, ...(n === 39 || (n === 41 && v < 2.4) ? { held: bowl } : {}),
        pose: n === 40 ? 'work' : 'stand', look: n === 40 ? 'down' : n === 42 ? 'up' : 'ahead' });
      if (n >= 41) cast.heir = son('eleazar', { x: n === 41 ? 296 : 360, y: n === 41 ? 246 : 241, dir: n === 41 && v < 3.4 ? -1 : 1, ...(n === 41 && v >= 2.4 ? { held: bowl } : {}), hand: n === 42 ? [8, -24] : undefined, look: n === 42 ? 'up' : 'ahead' });
    }
    if (n === 44) {
      cast.slayer = son('eleazar', { x: 322, y: 246, dir: 1, look: 'down', hand: v > 1 ? [9, -14] : null });
      D.drawBeast(f, A.beasts.goat, 362, 250, { dir: -1, pose: v > 3.4 ? 'down' : 'stand', name: 'offering' });
    }
    if (n === 46) cast.washer = son('japheth', { x: 176, y: 244, dir: 1, pose: 'work', look: 'down' });
    if (n === 47) {
      cast.breaker = son('eleazar', { x: 112, y: 246, dir: 1, look: 'down', hand: v < 1.4 ? [8, -20] : [8, -5] });
      cast.scourer = son('japheth', { x: 268, y: 247, dir: -1, pose: 'work', look: 'down' });
    }
    if (n === 49) {
      cast.end1 = son('aaron', { old: true, x: 262, y: 244, dir: 1, look: v > 2 ? 'down' : 'ahead' });
      cast.end2 = son('japheth', { x: 300, y: 252, dir: 1 });
      cast.end3 = son('eleazar', { x: 358, y: 240, dir: 1, hand: [8, -22], look: 'up' });
    }
    if (n === 40) {
      D.fire(P.as('fire'), t, 236, 248, 16, 13, 1);
      f.light(236, 240, 70, 0.8, 1);
      P.rect(224, 235, 25, 2, 0x5c4850);
      P.rect(226, 233, 21, 2, v > 2 ? 0xe8b468 : 0xfff0c8);
    }
    D.drawCast(f, s, A.mem, cast, { bearer: 296, second: 300, eatA: 116, eatB: 214, eatC: 160, eatD: 296, hear: 232, hear2: 232, high: 180, heir: 296, slayer: 300, washer: 176, breaker: 112, scourer: 268, end1: 250, end2: 292, end3: 340 },
      { walk: () => ({ pace: 30, max: 4 }), wind: 0.4 });
    if (n === 46 || n === 47) {
      drawBasin(P, t, n === 46 ? 204 : 236, 254);
      if (n === 46) {
        const dip = Math.round(Math.sin(t * 2.4) * 3);
        for (let j = 0; j < 11; j++) P.rect(194 + (j % 3), 230 + dip + j, 12 - (j >> 2), 1, j % 4 === 1 ? 0xc4bcc8 : 0xfffaf0);
        P.rect(198, 234 + dip, 3, 2, v < 4 ? 0xc05058 : 0xf0dcd8);
      } else {
        drawPot(P, 142, 252, v > 1.4 ? 1 : 0);
        f.light(142, 244, 60, 0.7, 1);
      }
    }
    if (n === 45) bowl(P, 158, 250, 1);
    const voice = s.track('voiceC', (n === 38 || n === 43) && v > 0.5 ? 1 : 0, 2);
    if (voice > 0.02) f.light(280, 180, 110, voice * 0.8, 1);
    if (late > 0.5) f.light(230, 220, 130, 0.35 * late, 1);
  }

  D.scene({
    id: 'trespass-offering',
    textArea: 'top',
    verses: {
      '5:1': 'Under a great red arch above the camp, a man is asked what he has seen. He turns his face away and keeps silent.',
      '5:2': 'He goes by a goat that has died, and his hand brushes it; he does not notice.',
      '5:3': 'He kneels to take the hand of a sick man, not knowing that it makes him unclean.',
      '5:4': 'He lifts his hand and swears an oath without thinking.',
      '5:5': 'Now he knows. Alone under the arch he kneels and confesses it.',
      '5:6': 'He leads a young ewe through the arch, toward the tent in the plain.',
      '5:7': 'At the altar, someone who cannot afford a lamb brings two doves in his hands.',
      '5:8': 'He gives them to the priest, who turns with them to the altar.',
      '5:9': 'The blood of the first marks the side of the altar, and the man kneels.',
      '5:10': 'The second is burned; the flames climb, and he looks up, forgiven.',
      '5:11': 'A poorer woman comes, with only a bowl of fine flour, no oil and no frankincense.',
      '5:12': 'The priest takes a handful and gives it to the fire, and the fire leaps up.',
      '5:13': 'She too is forgiven. The priest keeps the rest of the flour, and she steps back smiling.',
      '5:14': 'Light pours through the arch, and Moses stands in it, listening.',
      '5:15': 'A man has wronged the holy things. He brings a ram, and the priest weighs his silver.',
      '5:16': 'Five pieces are laid on the stone, and then one more: the fifth part added.',
      '5:17': 'A cloud covers the sun. A man stops, a hand to his heart: has he done wrong and not known it?',
      '5:18': 'The sun returns, and he leads a ram without blemish through the arch.',
      '5:19': 'Small beneath the rock, the man and his ram go down toward the tent.',
      '6:1': 'The afternoon turns to honey, and the LORD speaks to Moses again.',
      '6:2': 'A neighbour hands over a jar to be kept safe, and the man turns away with it.',
      '6:3': 'He has found a lost lamb. He keeps it behind him, lifts his hand and swears he has not.',
      '6:4': 'He comes back, the lamb at his heels, and puts the jar in its owner’s hands.',
      '6:5': 'He lays down five pieces of silver, and a sixth; his neighbour holds out a hand to him.',
      '6:6': 'Then he takes a ram through the arch to the priest.',
      '6:7': 'The offering burns. He gets up from his knees, forgiven for all of it.',
      '6:8': 'The sun is down, and light falls on Moses beside the altar.',
      '6:9': 'All night the fire burns under the stars, and two priests keep watch by it.',
      '6:10': 'In white linen a priest gathers the ashes and lays them beside the altar.',
      '6:11': 'In other clothes he carries the ashes away, out of the camp.',
      '6:12': 'At first light he brings wood from the pile, and the flames rise.',
      '6:13': 'Morning, and no one near. The fire stands tall on the altar; it never goes out.',
      '6:14': 'Beside the great tent a son of Aaron carries the grain offering to the altar.',
      '6:15': 'He puts a handful in the fire, with its oil and frankincense, and the smoke goes up.',
      '6:16': 'What is left the priests eat, sitting together in the holy place.',
      '6:17': 'One holds out the flat bread, baked without leaven.',
      '6:18': 'Another of Aaron’s sons comes and sits down to his share.',
      '6:19': 'By the door of the tent the LORD speaks to Moses.',
      '6:20': 'Aaron brings his own offering of flour, half for the morning and half for the night.',
      '6:21': 'It is baked in a pan with oil over a small fire.',
      '6:22': 'Old Aaron puts the bowl into the hands of the son who will follow him.',
      '6:23': 'This one is not eaten. All of it goes up in the fire.',
      '6:24': 'The sky turns to coral, and the LORD speaks once more.',
      '6:25': 'A priest lays his hand on a goat for the sin offering, and it goes down before the altar.',
      '6:26': 'The priest who offered it eats of it, in the court of the tent.',
      '6:27': 'A robe splashed with blood is washed clean in a bronze basin.',
      '6:28': 'The clay pot it was cooked in is broken; the bronze one is scoured and rinsed.',
      '6:29': 'In the dusk the priests sit and eat together. It is most holy.',
      '6:30': 'But the offering whose blood is brought into the tent no one eats. It burns, and they stand and watch.',
    },
    setup(k) {
      const WOOL = [0xfffcf0, 0xf0e4d0, 0xd0c0b0, 0x9c8c8c, 0x6c5c64], UMBER = [0xb87c5c, 0x7c4c40, 0x543438, 0x38242c, 0x241820], GREY = [0x9c8c8c, 0x6c5c60, 0x4c4048, 0x342c38, 0x201c28];
      return {
        mem: {}, stars: D.makeStars(170, 540, 150), arch: paintArchPlace(k), altar: paintAltarPlace(k), court: paintCourtPlace(k),
        beasts: { lamb: D.beasts(k, 'sheep', WOOL, 1), ram: D.beasts(k, 'sheep', WOOL, 2), dead: D.beasts(k, 'goat', GREY, 2), goat: D.beasts(k, 'goat', UMBER, 2) },
      };
    },
    frame(f, s, A) {
      const n = count(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), where === 'arch' ? 170 : 160, 2);
      f.haze = 0.08;
      f.wash = 0.42;
      ({ arch, altar, court })[where](f, s, A, s.now, s.vt, n);
    },
    post(f, s, A) {
      const t = s.now, n = count(s.cur);
      if (placeOf(n) === 'arch') {
        if (A.beam > 0.05) D.shaft(f, t, 262, GROUND + 24, 0.55 * A.beam, { spread: 44, lean: 30, color: 0xffe8b0 });
        return;
      }
      const [x, y, k] = A.smoke, lit = ['dusk', 'night', 'coral', 'firstlight'].includes(skyOf(n));
      D.rise(f, t, f.sx(x, 1), y, 3, k, placeOf(n) === 'court' ? 40 : 66, lit ? 0xf0b0a0 : 0xe8e4ec);
    },
  });
})(globalThis.Diorama);
