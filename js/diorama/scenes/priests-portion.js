// Leviticus 7. What is burned, what is eaten and until when, and what is given to the priests.
// Its own: the court seen over its own linen wall from a flowering slope, under green mountains that fill the sky; a family's
// thanksgiving on a hillside, where one day, a night, the morrow and the third day go by over the same cloth; and a herd
// on the brow of a hill before a great low sun.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp } = D;
  const smooth = (u) => D.smooth(clamp(u, 0, 1));
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (n) => (n >= 11 && n <= 21 ? 'hill' : n >= 22 && n <= 27 ? 'brow' : 'court');
  const SKIES = {
    morning: { cols: [0x2c6cc0, 0x5ca4dc, 0x9cd0e4, 0xd4ecdc, 0xf8f4cc], amb: [1.06, 1.03, 0.93] },
    day: { cols: [0x3478c8, 0x6cb0e0, 0xacd8e4, 0xe0ecd4, 0xfcf0c0], amb: [1.08, 1.04, 0.92] },
    gold: { cols: [0x5870b4, 0xa0a4c4, 0xf0c898, 0xffdc88, 0xfff0b0], amb: [1.08, 0.95, 0.76] },
    coral: { cols: [0x3c3480, 0x8c5490, 0xdc7078, 0xfca068, 0xffdc8c], amb: [0.98, 0.8, 0.75] },
    dusk: { cols: [0x1c2064, 0x4c3c88, 0xa05890, 0xe88078, 0xfcc080], amb: [0.78, 0.66, 0.82] },
    night: { cols: [0x080e34, 0x121e58, 0x24347c, 0x445498, 0x7c80b0], amb: [0.5, 0.55, 0.84] },
    dawn: { cols: [0x4454a0, 0x8c84bc, 0xe4a4b0, 0xfccca4, 0xffecc0], amb: [0.98, 0.9, 0.9] },
  };
  const skyOf = (n, v) => {
    if (n <= 10) return n <= 5 ? 'morning' : 'day';
    if (n <= 14) return 'day';
    if (n === 15) return 'coral';
    if (n === 16) return v < 3 ? 'night' : 'dawn';
    if (n <= 18) return 'day';
    if (n === 19) return 'gold';
    if (n <= 21) return 'dusk';
    if (n <= 24) return 'gold';
    if (n <= 26) return 'coral';
    if (n === 27) return 'dusk';
    return n <= 34 ? 'gold' : n <= 37 ? 'coral' : 'dusk';
  };

  const GRASS = [0xc8dc88, 0x98c464, 0x68a048, 0x48803c, 0x305c34];
  const FLOWERS = [['grass', 12, [0xe4f0a0, 0x9ccc60, 0x386c38]], ['stone', 0.7, [0xf0e4d0, 0xb4a89c, 0x706870]], ['grass', 3, [0xfff0c8, 0xf0b048, 0x486c38]], ['grass', 2, [0xf8a8b0, 0xd05068, 0x486c38]]];
  const DUST = [0xe8c48c, 0xd0a470, 0xb08458];
  const PRIEST = { person: 'eleazar', cloth: [0xfffaf0, 0xe8e0d4, 0xb4acb0], turban: [0xfffaf0, 0xc8c0c4] };
  const AARON = { ...PRIEST, person: 'aaron' };
  const YOUNG = { ...PRIEST, person: 'japheth' };
  const FATHER = { person: 'lot', cloth: [0x5088c8, 0x34609c, 0x203c6c] };
  const MOTHER = { person: 'ruth', cloth: [0xf0a040, 0xc87030, 0x884424] };
  const GIVER = { person: 'jacob', cloth: [0xd86048, 0xa83c3c, 0x702838] };
  const HERDER = { person: 'jabal', cloth: [0x40a090, 0x287068, 0x184848] };
  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.7), 0, cols.length - 1)];

  // ---- things carried and laid down
  const dish = (fat, kidneys) => (P, x, y, dir) => D.drawVessel(P, x + dir * 5, y, 7, fat, kidneys);
  function loaf(P, x, y, half) {
    P.rect(x - half + 1, y - 3, half * 2 - 1, 1, 0xf8d08c);
    P.rect(x - half, y - 2, half * 2 + 1, 2, 0xd8944c);
    P.rect(x - half + 1, y, half * 2 - 1, 1, 0x8c5030);
  }
  function wafers(P, x, y, half, count) {
    for (let i = 0; i < count; i++) {
      P.rect(x - half + (i % 2), y - i * 2, half * 2, 1, 0xfcecc0);
      P.rect(x - half + (i % 2), y - i * 2 + 1, half * 2, 1, 0xc89860);
    }
  }
  const bread = (P, x, y, dir) => loaf(P, x + dir * 4, y, 5);
  function meat(P, x, y, dir) {
    const at = x + dir * 5;
    for (let i = -7; i <= 7; i++) {
      const half = i < 3 ? 3.4 - Math.abs(i + 2) * 0.45 : 0.8;
      for (let j = -Math.round(half); j <= half; j++) P.put(at + i * dir, y + j - 2, i > 4 ? 0xfcf0dc : j < -1 ? 0xf0a088 : j < 2 ? 0xc05c50 : 0x7c3038);
    }
  }
  function hide(P, x, y, dir) {
    for (let j = 0; j < 14; j++) {
      const half = 6 - (j > 10 ? (j - 10) * 1.4 : 0) + Math.sin(j) * 0.7;
      for (let i = -Math.round(half); i <= half; i++) P.put(x + dir * 5 + i, y - 2 + j, pick([0xc88850, 0x9c5c38, 0x6c3c2c], 0.3 + (i + 6) / 7 + (vnoise(i / 3, j / 3, 31) - 0.5), x + i, y + j));
    }
  }

  // ==== the court, over its south wall
  const ALTAR = 316, FOOT = 204, SUMMIT = [372, 48];
  function paintCourt(k) {
    const range = k.layer(560, 160), floor = k.layer(560, 270), back = k.layer(560, 270), front = k.layer(560, 270), slope = k.layer(560, 270), clouds = k.layer(900, 64);
    const wild = D.ridge(141, 0, 12, 24, 0.6);
    const peaks = (x) => Math.max(8, 14 + Math.min(Math.abs(x - 412) * 0.72, 26 + Math.abs(x - 232) * 0.66, 48 + Math.abs(x - 70) * 0.5, 44 + Math.abs(x - 540) * 0.6) + wild(x) * 0.7);
    D.paintRange(range, { ridge: peaks, cols: [0xc4e080, 0x78b454, 0x42844a, 0x2c6048], foot: 0xc4e0a8, grain: 22, light: -1, snow: 13, seed: 142 });
    const worn = (x, y) => {
      const ring = ((x - ALTAR - 40) / 88) ** 2 + ((y - 203) / 11) ** 2 + (vnoise(x / 13, y / 4, 143) - 0.5) * 0.8;
      return ring < 1 ? pick(DUST, 0.4 + vnoise(x / 15, y / 3, 144) * 2, x, y) : null;
    };
    D.paintLand(floor, { top: 0, line: (x) => 146 + Math.sin(x / 60) * 3, cols: GRASS, marks: [['grass', 9, [0xd8e898, 0x90c45c, 0x407840]]], over: worn, seed: 145 });
    D.paintHangings(back, 0, 559, 166, 21, 26);
    D.paintHangings(front, 0, 559, 240, 28, 34);
    D.paintLand(slope, { top: 0, line: (x) => 252 - 24 * smooth((230 - x) / 230) + Math.sin(x / 37) * 2, cols: [0xa8d068, 0x78b050, 0x549044, 0x3c743c, 0x285434], marks: FLOWERS, seed: 146 });
    D.paintCloud(clouds, 'cumulus', 147, [0xffffff, 0xf0f0f4, 0xd0dcec, 0xb0c0dc], 0.45);
    return { range, floor, back, front, slope, clouds, tent: D.paintTabernacle(k, 0.5), altar: D.paintAltar(k, 36), oak: D.paintPlant(k, 'oak', 148, 1.25) };
  }

  function court(f, s, A, t, v, n) {
    const C = A.court, P = f.at(1), late = s.track('late', n === 38 ? 1 : 0, 3);
    f.camera(s.track('camC', n >= 6 && n <= 10 ? 14 : n >= 28 && n <= 34 ? 8 : 0, 4));
    if (n >= 35) D.overcast(f);
    else D.shine(f, n >= 28 ? 60 : 96, n >= 28 ? 74 : 44, { r: 10, halo: 110 });
    if (late > 0.1) D.drawStars(f, t, A.stars, late * 0.6);
    D.drift(f, t, C.clouds, 0.1, 2, { y: 58, reveal: 0.95 - late * 0.5 });
    f.layer(C.range, 0.3, { x: -40, y: 20 });
    if (late > 0.02) {
      f.light(SUMMIT[0], SUMMIT[1], 120, late * (1 + Math.sin(t * 2) * 0.08), 1);
      D.fire(P.as('summit'), t, SUMMIT[0], SUMMIT[1] + 2, Math.round(16 * late), Math.round(18 * late), 1);
    }
    f.layer(C.floor, 1, { x: -40 });
    f.layer(C.back, 1, { x: -40 });
    D.place(f, C.tent, 176, 194);
    D.drawCloud(P, t, 172, 134, 56, 18, late);
    const voice = s.track('voice', n === 28 ? 1 : 0, 2);
    if (voice > 0.02) f.light(244, 172, 70, voice, 1);

    const blaze = s.track('blaze', [5, 31].includes(n) && v > 1 ? 1 : 0.35, 2);
    A.smoke = D.drawAltar(f, t, C.altar, ALTAR, FOOT, blaze);
    A.blaze = blaze;

    const cast = {}, up = v > 1.2;
    if (n <= 5) {
      cast.eleazar = { ...PRIEST, x: n === 1 ? (v < 0.4 ? 236 : 282) : n === 2 ? (v < 2.5 ? 286 : 346) : 284, y: 209, dir: n === 2 && v > 2.5 ? -1 : 1, look: n === 5 ? 'up' : 'ahead',
        hand: n === 2 ? (v > 1 ? [8, -20] : [7, -13]) : n >= 3 ? (up && n !== 4 ? [8, -19] : [7, -13]) : null, held: n === 1 ? null : dish(n === 2 ? 0 : n === 3 ? smooth(v / 2) : n === 4 ? 1 : 1 - smooth((v - 1) / 2), n >= 4) };
      if (n <= 3) cast.giver = { ...GIVER, x: n === 1 ? 446 : 398, y: 205, dir: -1, look: n === 2 ? 'down' : 'ahead', hand: n === 2 && up ? [8, -10] : null };
    } else if (n <= 10) {
      const handed = n === 7 || n === 8;
      cast.eleazar = { ...PRIEST, x: handed ? 352 : n === 9 ? 366 : 384, y: 206, dir: 1, pose: n === 6 ? 'sit' : 'stand', look: n === 6 ? 'down' : 'ahead',
        hand: up || n === 6 ? [7, -14] : null, held: n === 6 ? meat : n === 7 && up ? meat : n === 8 && up ? hide : n === 10 ? bread : null };
      for (const [i, key] of ['aaron', 'ithamar', 'son', 'other'].entries()) {
        const x = [410, 428, 446, 400][i], y = [198, 208, 199, 209][i];
        if (n === 9 && i > 1) continue;
        cast[key] = { ...(i ? i === 1 ? YOUNG : PRIEST : AARON), x: x + (n === 9 ? 18 : 0), y, dir: -1, pose: n === 6 ? 'sit' : 'stand', look: n === 6 && Math.sin(t + i * 2) > 0 ? 'down' : 'ahead',
          hand: n === 6 ? [7, Math.round(-14 - 3 * Math.max(0, Math.sin(t * 1.3 + i * 2)))] : n === 10 && v > 0.7 + i * 0.7 ? [7, -14] : null, held: n === 10 && v > 0.7 + i * 0.7 ? bread : null };
      }
      if (n === 9) cast.giver = { ...GIVER, x: v < 0.4 ? 440 : 398, y: 207, dir: -1, held: (Q, x, y, dir) => wafers(Q, x + dir * 5, y, 6, 4) };
    } else {
      const together = n >= 34 && n <= 37;
      if (n === 28 || n === 38) cast.moses = { x: n === 28 ? (v < 0.4 ? 300 : 266) : 372, y: 206, dir: n === 28 ? -1 : 1, look: 'up', hold: 'staff' };
      if (n >= 29 && n <= 37) {
        const aaronX = n <= 30 ? 360 : n === 31 ? 356 : 268;
        cast.aaron = { ...AARON, x: together ? 262 : aaronX, y: 205, dir: 1, look: n === 35 ? 'up' : 'ahead', hand: n === 30 ? [8, -14] : n === 31 ? [7, -14] : n === 35 && up ? [7, -16] : null, held: n === 31 ? meat : null };
        cast.eleazar = { ...PRIEST, x: together ? 280 : n === 31 ? 284 : n === 32 ? 362 : n === 33 ? (v < 0.6 ? 362 : 286) : 284, y: 208, dir: n === 33 && v > 0.6 && v < 3 ? -1 : 1, look: n === 31 ? 'up' : 'ahead',
          hand: n === 31 || n === 32 || n === 33 ? [8, -17] : null, held: n === 33 || (n === 32 && v > 3) ? meat : n === 31 ? dish(1 - smooth((v - 1) / 2)) : null };
        cast.ithamar = { ...YOUNG, x: 244, y: 208, dir: 1, look: n === 35 ? 'up' : 'ahead' };
        const swing = n === 30 && v > 2 ? Math.sin(t * 2) * 4 : 0;
        if (n >= 30 && n <= 34) cast.giver = { ...GIVER, x: n === 30 ? (v < 0.4 ? 440 : 382) : n === 31 ? 398 : n === 32 ? 386 : 392, y: 207, dir: -1,
          hand: n === 30 ? [8 + Math.round(swing), -15] : n === 32 && v < 3 ? [8, -21] : null, held: n === 30 ? dish(1) : n === 32 && v < 3 ? meat : null };
      }
    }
    const shone = s.track('shone', n === 35 || n === 36 ? 1 : 0, 2);
    A.shone = shone;
    if (shone > 0.02) f.light(262, 186, n === 36 ? 130 : 80, shone, 1);
    if (n >= 2 && n <= 3) D.drawBeast(f, A.beasts.ram, 372, 205, { dir: -1, pose: n === 3 ? 'down' : 'stand', name: 'offering', show: s.track('ram', n === 2 ? 1 : 0, 1.5) });
    if (n === 37) {
      const row = s.p('7:37', 2.5);
      D.drawBeast(f, A.beasts.ox, 408, 200, { dir: -1, name: 'bullock', show: row });
      D.drawBeast(f, A.beasts.ram, 376, 209, { dir: -1, name: 'sheep', show: row });
      D.drawBeast(f, A.beasts.goat, 446, 209, { dir: -1, name: 'goat', show: row });
    }
    D.drawCast(f, s, A.mem, cast, { eleazar: 236, aaron: 410, ithamar: 428, son: 446, other: 400, giver: 446, moses: 300 }, { walk: () => ({ pace: 28, max: 4 }), wind: 0.4, spread: 1 });
    if (n === 37) for (const [i, x] of [344, 354].entries()) loaf(P, x, 209 - i * 3, 5);
    D.drawCrowd(f, s, A.mem, 'people', 16, (i) => {
      if (n !== 29 && n !== 34 && n !== 35 && n !== 36) return null;
      const knot = [408, 432, 456][i % 3], x = Math.round(knot + (h2(i, 45) - 0.5) * 22);
      const bow = n === 36 && v > 0.6 + h2(i, 47) * 2;
      return { x, y: Math.round(186 + h2(i, 46) * 22), scale: 1, ...D.idle(t, i, -1), ...(bow ? { pose: 'kneel', look: 'down' } : {}), ...(n === 29 && i % 3 === 0 ? { dir: -1, hand: [7, -14], held: dish(1) } : {}) };
    }, { dur: 2 });
    f.layer(C.front, 1, { x: -40 });
    f.layer(C.slope, 1, { x: -40 });
    D.windGrass(P, t, [-10, 500, 256, 268], [0xe4f0a0, 0x8cc058], { count: 60, seed: 149 });
    D.place(f, C.oak, 22, 260);
  }

  // ==== the family's hillside
  const CLOTH = [270, 244], EMBERS = [196, 246];
  const rise = (x) => 212 - 96 * smooth((x - 50) / 430) + Math.sin(x / 29) * 1.6;
  function paintHill(k) {
    const range = k.layer(560, 130), vale = k.layer(560, 270), land = k.layer(560, 270), clouds = k.layer(900, 60);
    D.paintRange(range, { ridge: D.ridge(152, 46, 34, 74, 0.5), cols: [0xdcdcf0, 0xa4b0dc, 0x7c88c0, 0x5c689c], foot: 0xc8dcc8, grain: 20, light: -1, snow: 18, seed: 153 });
    const stream = (x, y) => Math.abs(y - 184 - Math.sin(x / 26) * 5 + x * 0.05) < 1.8;
    D.paintLand(vale, { top: 0, line: (x) => 150 + Math.sin(x / 50) * 3, cols: [0xd4e0a4, 0xb4d080, 0x8cb860, 0x6ca054, 0x50884c], marks: [['grass', 5, [0xdce89c, 0x94c064, 0x588c4c]]], seed: 154,
      over: (x, y) => (stream(x, y) ? pick([0xd0ecf0, 0x80bcd8, 0x5494bc], vnoise(x / 6, y, 155) * 2.4, x, y) : null) });
    const path = (x, y, p) => (Math.abs(y - rise(x - 40) - 48 + (x - 400) * 0.12) < 4 + p * 5 + (vnoise(x / 9, y / 4, 156) - 0.5) * 7 && x > 330 ? pick(DUST, vnoise(x / 13, y / 3, 157) * 2.6, x, y) : null);
    D.paintLand(land, { top: 0, line: (x) => rise(x - 40), cols: GRASS, marks: FLOWERS, over: path, seed: 158 });
    D.paintCloud(clouds, 'cumulus', 159, [0xffffff, 0xf4f0f0, 0xd8dcec, 0xb8c0dc], 0.35);
    return { range, vale, land, clouds, oak: D.paintPlant(k, 'oak', 160, 1.35), far: D.paintTabernacle(k, 0.16), cypress: D.paintPlant(k, 'cypress', 161, 0.8),
      tent: D.paintTent(k, { w: 118, h: 54, poles: 3, cols: [0xb87858, 0x8c5044, 0x5c3438], stripe: 0xe8c088 }) };
  }

  function hill(f, s, A, t, v, n) {
    const H = A.hill, P = f.at(1), sky = skyOf(n, v), night = s.track('nightH', sky === 'night' ? 1 : 0, 2);
    const low = sky === 'coral' || sky === 'dusk' || sky === 'dawn';
    f.camera(s.track('camH', n === 20 || n === 21 ? -12 : n >= 12 && n <= 14 ? 10 : 0, 4));
    if (sky === 'night' || sky === 'dusk') D.overcast(f);
    else D.shine(f, sky === 'dawn' ? 330 : low ? 214 : 236, sky === 'dawn' ? 88 : low ? 104 : 46, { r: 10, halo: 120 });
    if (night > 0.05) {
      D.drawStars(f, t, A.stars, night);
      if (night > 0.6) D.moon(f, 270, 34, 0.8, 8);
    }
    D.drift(f, t, H.clouds, 0.1, 2.5, { y: 44, reveal: 0.9 - night * 0.7 });
    f.layer(H.range, 0.3, { x: -40, y: 40 });
    f.layer(H.vale, 0.7, { x: -40 });
    D.place(f, H.far, 192, 172, { depth: 0.7 });
    A.farSmoke = 1;
    f.layer(H.land, 1, { x: -40 });
    for (const x of [436, 454]) D.place(f, H.cypress, x, Math.round(rise(x)) + 6);
    D.place(f, H.tent, 392, 212);
    D.place(f, H.oak, 86, 232);
    D.windGrass(P, t, [0, 480, 222, 266], [0xe4f0a0, 0x98c464], { count: 110, seed: 162 });

    // the cloth, and what is on it
    const [cx, cy] = CLOTH;
    for (let j = 0; j < 9; j++) for (let i = -38 + (8 - j); i <= 38 - (8 - j); i++) P.put(cx + i, cy + j - 4, j === 8 || Math.abs(i) > 35 - (8 - j) ? 0xb84848 : pick([0xfcf0d8, 0xe8d4b8, 0xc8a894], vnoise(i / 9, j / 2, 163) * 2, i, j));
    const flat = s.track('flat', n === 12 ? (v > 1 ? 1 : 0) : n === 11 ? 0 : n <= 14 ? 1 : n === 15 ? (v > 3 ? 0.3 : 1) : 0, 1.6), risen = s.track('risen', n === 13 ? (v > 1 ? 1 : 0) : n === 14 || n === 15 || n === 19 ? 1 : 0, 1.6);
    for (let i = 0; i < 3; i++) if (flat > i / 3) wafers(P, cx - 25 + i * 13, cy + 1, 5, Math.max(1, Math.round(4 * flat)));
    for (let i = 0; i < 3; i++) if (risen > (i + 0.5) / 3) loaf(P, cx + 12 + i * 8, cy + (i % 2) * 2, 5);
    if (n >= 15 && n !== 17 && n !== 18) D.drawVessel(P, cx - 4, cy, 8, n === 16 && v > 5 ? 0.4 : 1);

    const burn = s.track('burnH', n === 17 || n === 18 ? (n === 17 && v < 1 ? 0.3 : 1) : n === 19 ? 0.7 : n === 15 || n === 16 || n >= 20 ? 0.45 : 0, 1.5);
    A.hillSmoke = burn;
    if (burn > 0.05) {
      for (let i = 0; i < 7; i++) P.rect(EMBERS[0] - 13 + i * 4, EMBERS[1] + (i % 2), 4, 3, i % 2 ? 0x8c8088 : 0xb0a49c);
      D.fire(P.as('fire'), t, EMBERS[0], EMBERS[1], Math.round(8 + burn * 10), Math.round(6 + burn * 20), 1);
      f.light(EMBERS[0], EMBERS[1] - 8, 130, 0.35 + burn * 0.6, 1);
    }
    if (low || night > 0.1) f.light(cx, cy - 22, 120, 0.5, 1);

    const eats = n === 15 || n === 16 || n === 19, up = v > 1.2;
    const bite = (i) => [7, Math.round(-14 - 4 * Math.max(0, Math.sin(t * 1.2 + i * 2)))];
    const cast = {};
    cast.father = { ...FATHER, scale: 2, y: 250, x: n === 17 ? (v < 0.5 ? 262 : 226) : n === 18 ? 246 : n === 14 ? 252 : 226, dir: n === 11 || n === 17 || (n === 18 && v < 1.5) || n >= 20 ? -1 : 1,
      pose: eats ? 'sit' : 'stand', look: n === 14 && up ? 'up' : n === 18 ? 'down' : 'ahead', hand: n === 11 && up ? [8, -18] : n === 14 && up ? [7, -24] : n === 17 && up ? [9, -12] : eats ? bite(0) : n === 20 && up ? [8, -14] : null,
      held: n === 14 ? bread : n === 17 && v < 2.6 ? meat : null };
    cast.mother = { ...MOTHER, scale: 2, y: 248, x: n === 11 ? 330 : n === 12 || n === 13 ? (v < 0.3 ? 352 : 322) : 318, dir: -1, pose: eats ? 'sit' : 'stand', look: n === 12 || n === 13 ? 'down' : 'ahead',
      hand: eats ? bite(1) : (n === 12 || n === 13) && v < 2 ? [8, -12] : null, held: n === 13 && v < 1.6 ? bread : n === 12 && v < 1.6 ? (Q, x, y, dir) => wafers(Q, x + dir * 5, y, 6, 4) : null };
    cast.boy = { person: 'seth', x: n === 14 ? 292 : 288, y: 236, dir: -1, pose: eats ? 'sit' : 'stand', look: n === 14 ? 'up' : 'ahead', hand: eats ? bite(2) : null };
    cast.girl = { person: 'daughter', x: n === 18 ? 300 : 264, y: 235, dir: n >= 20 || n === 11 ? -1 : 1, pose: eats ? 'sit' : 'stand', hand: eats ? bite(3) : null };
    if (n === 14) cast.priest = { ...PRIEST, scale: 2, x: v < 0.4 ? 150 : 206, y: 250, dir: 1, hand: v > 2 ? [8, -15] : null };
    if (n >= 20) cast.unclean = { person: 'cain', cloth: [0x94a060, 0x687440, 0x404c30], scale: 2, x: n === 20 ? 142 : v < 0.8 ? 142 : 44, y: 254, dir: n === 20 && v < 2 ? 1 : -1, look: 'down' };
    if (n >= 20) f.light(cast.unclean.x, 224, 60, 0.45, 1);
    D.drawCast(f, s, A.mem, Object.fromEntries(Object.entries(cast).map(([key, who]) => [`h${key}`, who])), { hfather: 226, hmother: 330, hboy: 288, hgirl: 264, hpriest: 150, hunclean: 142 },
      { walk: () => ({ pace: 32, max: 4 }), wind: 0.5, spread: 1 });
  }

  // ==== the brow of the hill
  const crest = (x) => 146 + ((x - 290) / 300) ** 2 * 46 + Math.sin(x / 23) * 1.4;
  function paintBrow(k) {
    const range = k.layer(560, 110), hillside = k.layer(560, 270), near = k.layer(560, 270), bars = k.layer(900, 60);
    D.paintRange(range, { ridge: D.ridge(172, 50, 22, 60, 0.4), cols: [0xe8b0b8, 0xb888b0, 0x8c6ca0, 0x685488], foot: 0xf0c8a8, grain: 18, light: 1, seed: 173 });
    const terrace = (x, y) => (Math.abs(y - crest(x - 40) - 24 - Math.sin(x / 44) * 7) < 2.4 ? pick(DUST, vnoise(x / 9, y / 2, 174) * 2.6, x, y) : null);
    D.paintLand(hillside, { top: 0, line: (x) => crest(x - 40), cols: [0xf0d880, 0xd8b45c, 0xb49048, 0x8c7840, 0x64643c], marks: [['grass', 12, [0xfcecA0, 0xd8b45c, 0x8c6c3c]], ['stone', 0.6, [0xf8dcc0, 0xc09c88, 0x7c6064]]], over: terrace, seed: 175 });
    D.paintLand(near, { top: 0, line: (x) => 204 + 14 * Math.sin((x - 20) / 90) * smooth((x + 60) / 300), cols: [0xa8c868, 0x7ca850, 0x588844, 0x406c3c, 0x2c5034], marks: FLOWERS, seed: 176 });
    D.paintCloud(bars, 'bars', 177, [0xffe0a8, 0xfcb088, 0xd87c88, 0x9c5c8c], 0.5);
    return { range, hillside, near, bars, cypress: [178, 179].map((seed, i) => D.paintPlant(k, 'cypress', seed, 1.5 - i * 0.35)),
      tents: [[0xc89878, 0x946458, 0x604448], [0xa86c5c, 0x784850, 0x4c3040]].map((cols, i) => D.paintTent(k, { w: 76 - i * 14, h: 38 - i * 6, poles: 3 - i, cols })) };
  }

  function brow(f, s, A, t, v, n) {
    const B = A.brow, P = f.at(1), dark = s.track('darkB', n === 27 ? 1 : 0, 2), lamps = s.track('lampsB', n >= 26 ? 1 : 0, 2);
    f.camera(s.track('camB', n === 24 ? -14 : n === 26 ? 14 : 0, 4));
    if (n === 27) D.overcast(f);
    else D.shine(f, 262, n >= 25 ? 116 : 96, { r: 22, halo: 170 });
    if (dark > 0.05) D.drawStars(f, t, A.stars, dark * 0.7);
    D.drift(f, t, B.bars, 0.1, 2, { y: 34, reveal: 0.7 });
    f.layer(B.range, 0.3, { x: -40, y: 78 });
    D.flock(P, t, 7, 84, 0x6c4c6c);
    f.layer(B.hillside, 1, { x: -40 });

    const file = s.track('fileB', n === 22 ? 0 : 1, 3), going = n === 23 && v < 3;
    for (const [i, [kind, x]] of [['ox', 208], ['ram', 262], ['goat', 306], ['ox', 362]].entries()) {
      const at = Math.round(x + (1 - file) * 70);
      D.drawBeast(f, A.beasts[kind], at, Math.round(crest(at)) + 5, { dir: -1, pose: going ? D.gait(t, true) : Math.sin(t / 4 + i * 2) > 0 ? 'graze' : 'stand', name: `${kind}${i}`, show: file });
    }
    if (n === 24) D.creature(f.at(1, { reveal: s.p('7:24', 2) }).as('lion'), 'lion', 78, Math.round(crest(78)) + 2, { dir: -1, frame: t * 2 });
    if (n === 24) D.drawBeast(f, A.beasts.ram, 156, 196, { dir: 1, pose: 'down', name: 'torn sheep', show: s.p('7:24', 1) });
    const lone = {};
    if (n === 27) lone.lone = { person: 'cain', cloth: [0x94a060, 0x687440, 0x404c30], x: v < 0.6 ? 236 : 160, dir: -1, look: 'down' };
    if (n === 27) f.light(170, 146, 70, 0.6, 1);
    D.drawCast(f, s, A.mem, lone, { lone: 236 }, { feet: (x) => Math.round(crest(x)) + 4, walk: () => ({ pace: 18, max: 6 }), wind: 0.8 });

    f.layer(B.near, 1, { x: -40 });
    D.place(f, B.cypress[1], 474, 214); D.place(f, B.cypress[0], 446, 222);
    D.place(f, B.tents[1], 330, 218); D.place(f, B.tents[0], 398, 232);
    D.windGrass(P, t, [0, 480, 224, 266], [0xe4f0a0, 0x84b454], { count: 90, seed: 180 });
    if (lamps > 0.02) for (const [x, y] of [[330, 212], [398, 224]]) {
      P.glow(x, y, 0xffd888, lamps * 1.4);
      P.glow(x, y - 1, 0xfff0b8, lamps * 1.4);
      f.light(x, y, 62, lamps * (0.85 + Math.sin(t * 5 + x) * 0.05), 1);
    }
    const voice = s.track('voiceB', n === 22 ? 1 : 0, 2);
    f.light(112, 214, 90, 0.35 + voice * 0.5, 1);
    A.voice = voice;
    const cast = { bmoses: { person: 'moses', scale: 2, x: n === 22 && v < 0.4 ? 60 : 104, y: 254, dir: 1, look: n === 22 ? 'up' : 'ahead', hold: 'staff', hand: n === 23 && v > 1 ? [8, -20] : n === 25 && v > 1 ? [8, -14] : null } };
    if (n === 24) cast.herder = { ...HERDER, x: v < 0.4 ? 220 : 188, y: 199, dir: -1, pose: v > 2 ? 'kneel' : 'stand', look: 'down' };
    if (n === 24) cast.tanner = { ...HERDER, person: 'laban', cloth: [0xc87850, 0x945040, 0x603438], scale: 2, x: 252, y: 254, dir: -1, look: 'down', hand: [7, Math.round(-13 + Math.sin(t * 3) * 1.5)], held: hide };
    if (n === 25) cast.refuser = { ...GIVER, scale: 2, x: v < 2 ? 238 : 258, y: 254, dir: -1, look: 'down', hand: v < 2 ? [7, -13] : null, held: v < 1.6 ? dish(1) : null };
    if (n === 25 && v >= 1.6) D.drawVessel(P, 226, 252, 8, 1);
    if (n === 26) cast.pourer = { ...MOTHER, scale: 2, x: v < 0.3 ? 356 : 326, y: 256, dir: -1, look: 'down', hand: [8, -11], held: dish(0) };
    D.drawCrowd(f, s, A.mem, 'camp', 15, (i) => {
      const x = [178, 214, 292][i % 3] + Math.round((h2(i, 55) - 0.5) * 26), at = { x, y: Math.round(217 + h2(i, 56) * 17), scale: 1, ...D.idle(t, i, x > 250 ? -1 : 1) };
      if (n === 22 || (n === 24 && i % 3)) return null;
      return n === 23 && v > 1.5 ? { ...at, look: 'up' } : n === 27 ? { ...at, look: 'up', dir: -1 } : at;
    }, { dur: 1.6 });
    D.drawCast(f, s, A.mem, cast, { bmoses: 60, herder: 220, tanner: 252, refuser: 238, pourer: 356 }, { walk: () => ({ pace: 30, max: 3 }), wind: 0.5, spread: 1 });
    if (n === 26 && v > 1.4 && v < 5) for (let j = 0; j < 20; j++) P.put(309 + (Math.floor(t * 9 + j) % 3 === 0), 236 + j, 0xb03038);
  }

  D.scene({
    id: 'priests-portion', textArea: 'top',
    verses: {
      '7:1': 'Morning in the court under the green mountains; a priest walks out to the altar, and a man waits with his offering.',
      '7:2': 'A ram is led up to the altar, and the priest goes round it with the bowl.',
      '7:3': 'The fat is heaped on a bronze dish, and he lifts it.',
      '7:4': 'The two kidneys are laid on the fat.',
      '7:5': 'He gives it to the fire; the flame stands up and the smoke climbs the mountain.',
      '7:6': 'The priests sit down together in the holy place and eat.',
      '7:7': 'They rise, and the one who made the atonement is given his share.',
      '7:8': 'He is handed the skin of the burnt offering, and holds it over his arm.',
      '7:9': 'A man comes with bread from the oven and the pan, stacked in his hands.',
      '7:10': 'A loaf goes to each of Aaron’s sons, one as much as another.',
      '7:11': 'On a flowering hillside a father points his family to the smoke of the tabernacle, far below.',
      '7:12': 'The mother brings thin cakes and wafers from the tent and lays them on the cloth.',
      '7:13': 'Beside them she sets round loaves of leavened bread.',
      '7:14': 'A priest climbs the hill, and the father lifts up one loaf out of them all.',
      '7:15': 'The sun goes down, and the family eats together before the day is over.',
      '7:16': 'The moon passes over; the morning comes, and they finish what was left.',
      '7:17': 'On the third day the father lays what remains on the fire.',
      '7:18': 'He turns back from it with empty hands; nobody eats.',
      '7:19': 'The fire takes what was touched, and those who are clean sit down to the meal.',
      '7:20': 'At dusk a man stands apart under the oak, and the father lifts a hand to stop him.',
      '7:21': 'He turns and goes away down the hill alone, while the family watches.',
      '7:22': 'Under a great low sun Moses stops, looks up and listens.',
      '7:23': 'Ox, sheep and goat come along the brow of the hill, and Moses shows them to the people.',
      '7:24': 'A lion goes off along the hill from a torn sheep; below, a man works its fat into a hide.',
      '7:25': 'A man sets his dish of fat down in the grass and steps back from it.',
      '7:26': 'Lamps are lit in the tents, and a woman pours the blood out on the ground.',
      '7:27': 'The sun is gone; one man walks away along the brow under the first stars.',
      '7:28': 'Gold light in the court; Moses stands before the door of the tent, and it shines.',
      '7:29': 'The people come in with their peace offerings in their hands.',
      '7:30': 'A man brings his own, and with Aaron before him he waves it to and fro.',
      '7:31': 'The fat goes up in flame; Aaron holds the breast that is left for him and his sons.',
      '7:32': 'The man lifts up the right shoulder and gives it to the priest.',
      '7:33': 'The priest carries his part across the court.',
      '7:34': 'The people stand on one side of the altar, Aaron and his sons on the other.',
      '7:35': 'A clear light comes down on Aaron and his sons.',
      '7:36': 'The light spreads over the court, and the people kneel.',
      '7:37': 'Bullock, sheep, goat and bread stand together beside the altar: all the offerings.',
      '7:38': 'Night comes on; Moses looks up alone at the fire on the top of Sinai.',
    },
    setup(k) {
      const RAM = [0xfffaf0, 0xece0d0, 0xc8b8ac, 0x988880, 0x605458], OX = [0xd08858, 0xa86040, 0x804434, 0x582e2c, 0x382024], GOAT = [0x8c7468, 0x685450, 0x4c3c40, 0x342a34, 0x201c28];
      return { mem: {}, stars: D.makeStars(120, 520, 130), court: paintCourt(k), hill: paintHill(k), brow: paintBrow(k),
        beasts: { ram: D.beasts(k, 'sheep', RAM, 1), ox: D.beasts(k, 'cow', OX, 1), goat: D.beasts(k, 'goat', GOAT, 1) } };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n, v), 160, 2);
      f.haze = 0.08;
      f.wash = 0.4;
      ({ court, hill, brow })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = num(s.cur), where = placeOf(n);
      if (where === 'court') {
        if (A.smoke) D.rise(f, t, ...[A.smoke].flat().slice(0, 2), 3, 0.35 + A.blaze * 0.6, 50, 0xf4dcc0);
        if (A.shone > 0.02) D.shaft(f, t, 262, 206, A.shone * 0.45, { spread: 34, lean: -50, color: 0xfff0c0 });
      } else if (where === 'hill') {
        D.rise(f, t, 214, 160, 1.2, 0.6, 24, 0xf0e4e0);
        if (A.hillSmoke > 0.1) D.rise(f, t, EMBERS[0], EMBERS[1] - 18, 3, A.hillSmoke * 0.6, -36, 0xecd0b8);
      } else if (A.voice > 0.02) D.shaft(f, t, 108, 254, A.voice * 0.4, { spread: 30, lean: 40, color: 0xffe8b0 });
    },
  });
})(globalThis.Diorama);
