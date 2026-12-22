// Leviticus 9. On the eighth day Aaron makes his first offerings and blesses the people, and fire comes out from the LORD.
// Its own: a green bowl of hills with the whole people on its slopes and the tent at its heart; the altar on a mound,
// with an earthen ramp that everything is carried up; and at dusk a river of fire from the tent to the altar.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp } = D;
  const smooth = (u) => D.smooth(clamp(u, 0, 1));
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (n) => (n <= 6 || n >= 23 ? 'bowl' : 'mound');

  const SKIES = {
    dawn: { cols: [0x4c58a8, 0x8c88c4, 0xe4a8b8, 0xfcccA4, 0xfff0c4], amb: [0.98, 0.9, 0.92] },
    morning: { cols: [0x2c74c4, 0x60a8dc, 0xa0d4e8, 0xd8ecdc, 0xfcf4cc], amb: [1.05, 1.03, 0.95] },
    day: { cols: [0x2468bc, 0x509cd8, 0x8cc8ec, 0xc4e8ec, 0xf0f4d8], amb: [1.08, 1.05, 0.96] },
    gold: { cols: [0x5c78b8, 0xa0a8c0, 0xecc894, 0xffd880, 0xfff0b0], amb: [1.08, 0.95, 0.77] },
    coral: { cols: [0x40388c, 0x905494, 0xe07474, 0xfca468, 0xffdc8c], amb: [1, 0.83, 0.76] },
    dusk: { cols: [0x181c5c, 0x443888, 0x945490, 0xdc7878, 0xfcb87c], amb: [0.72, 0.62, 0.8] },
  };
  const skyOf = (n) => (n === 1 ? 'dawn' : n <= 6 ? 'morning' : n <= 14 ? 'day' : n <= 20 ? 'gold' : n <= 22 ? 'coral' : 'dusk');

  const GRASS = [0xd0e088, 0x9cc860, 0x6ca44c, 0x4c8440, 0x346038];
  const TURF = [['grass', 11, [0xe4f0a4, 0x9ccc60, 0x3c7440]], ['stone', 0.5, [0xf0e4d8, 0xb8a8a4, 0x746870]], ['grass', 2.2, [0xffe4ec, 0xe890b0, 0x4c7040]]];
  const DUST = [0xe8b890, 0xcc9470, 0xa87458];
  const LINEN = [0xfffaf0, 0xe8e0d4, 0xb4acb0], WRAP = [0xfffaf0, 0xc8c0c4];
  const BLOOD = 0x9c2830;
  const SONS = [['nadab', 'son'], ['abihu', 'seth'], ['eleazar', 'eleazar'], ['ithamar', 'japheth']];
  const ELDERS = ['abram', 'jacob', 'laban', 'reuel', 'isaac'];
  const COW = [0xd09060, 0xa86844, 0x804c34, 0x5c3428, 0x3c2420], CALF = [0xf0bc80, 0xd09458, 0xa86c40, 0x784834, 0x50302c];
  const WOOL = [0xfff4dc, 0xe4d0b0, 0xc0a488, 0x947868, 0x64504c], GOAT = [0x94705c, 0x6c4c40, 0x4c3430, 0x342428, 0x241a20];

  // ---- what is carried
  const dish = (fat, kidneys) => (P, x, y, dir) => D.drawVessel(P, x + dir * 7, y, 9, fat, kidneys);
  function shoulder(P, x, y, dir) {
    for (let i = -4; i <= 15; i++) {
      const half = i > 10 ? 1 : 5.5 * Math.sqrt(Math.max(0.05, 1 - ((i - 3) / 8) ** 2));
      for (let d = -Math.round(half); d <= Math.round(half); d++) {
        P.put(x + dir * i, y - 3 + d, i > 10 ? 0xfff0d8 : d < -half * 0.5 ? 0xf0b09c : d < half * 0.4 ? 0xb85048 : 0x7c3038);
      }
    }
  }
  const richShoulder = (P, x, y, dir) => {
    shoulder(P, x, y, dir);
    for (let i = -2; i <= 8; i++) for (let j = 0; j < 4 - Math.abs(i - 3) * 0.5; j++) P.put(x + dir * i, y - 9 - j, j > 1 ? 0xfff8e4 : 0xecd4b0);
  };
  // Drops thrown from (x0, y0) to (x1, y1), over and over for as long as the hand sprinkles.
  function sprinkle(P, t, x0, y0, x1, y1, cols) {
    for (let i = 0; i < 16; i++) {
      const u = D.mod(t * 0.8 + h2(i, 61), 1), tx = x1 + (h2(i, 62) - 0.5) * 40, ty = y1 + h2(i, 63) * 16;
      P.rect(Math.round(x0 + (tx - x0) * u), Math.round(y0 + (ty - y0) * u - Math.sin(u * Math.PI) * 12), 2, 2, cols[i % cols.length]);
    }
  }

  // ==== the bowl of the hills: people on both slopes, the tent and the altar at the bottom
  const rim = (x) => 250 - 112 * ((x - 240) / 240) ** 2 + Math.sin(x / 23) * 1.5;
  const DOOR = [234, 194], YARD = [332, 224];

  function paintBowl(k) {
    const mount = k.layer(600, 190), back = k.layer(560, 270), wall = k.layer(560, 270), slopes = k.layer(560, 270), clouds = k.layer(900, 70);
    const rough = D.ridge(401, 146, 46, 70, 0.6);
    D.paintRange(mount, {
      ridge: (x) => Math.max(8, rough(x) - 104 * Math.exp(-(((x - 340) / 92) ** 2))),
      cols: [0xf4b898, 0xd48c78, 0x985c70, 0x644868], foot: 0xc4cc98, grain: 26, light: -1, seed: 402,
    });
    D.paintLand(back, {
      top: 0, line: (x) => 164 - 44 * ((x - 280) / 280) ** 2 + Math.sin(x / 31) * 3, cols: [0xc8dc94, 0x9cc870, 0x74a854, 0x548c48],
      marks: [['grass', 9, [0xdcec9c, 0x90bc5c, 0x4c7c44]]], seed: 403,
      over: (x, y) => D.trail(x, y, 222 + Math.sin(x / 40) * 2, x > 250 && x < 420 ? 9 : 5, DUST, 404),
    });
    D.paintHangings(wall, 60, 440, 188, 20, 27);
    D.paintLand(slopes, { top: 0, line: (x) => rim(x - 40), cols: [0xb8d870, 0x84bc58, 0x5c9c4c, 0x408044, 0x2c5c3c], marks: TURF, seed: 405 });
    D.paintCloud(clouds, 'cumulus', 406, [0xfffaf4, 0xf4e8ec, 0xd8d0e4, 0xb0b4d4], 0.4);
    return {
      mount, back, wall, slopes, clouds, tent: D.paintTabernacle(k, 0.55), altar: D.paintAltar(k, 30),
      cypress: D.paintPlant(k, 'cypress', 407, 0.8), oak: D.paintPlant(k, 'oak', 408, 0.5), broom: D.paintPlant(k, 'broom', 409, 1),
      bull: D.beasts(k, 'cow', COW, 1), ram: D.beasts(k, 'sheep', WOOL, 1), goat: D.beasts(k, 'goat', GOAT, 1),
    };
  }

  // A stream of flame from the door of the tent, over the court, down upon the altar; `run` is how far it has come.
  function drawStream(P, t, run, k) {
    const [x0, y0] = DOOR, x1 = YARD[0], y1 = YARD[1] - 22, long = (x1 - x0) * run;
    for (let i = 0; i <= long; i++) {
      const u = i / (x1 - x0), mid = y0 + (y1 - y0) * u - Math.sin(u * Math.PI) * 26 + Math.sin(i / 9 - t * 7) * 2;
      const half = (5 + vnoise(i / 7 - t * 6, 3, 411) * 7) * k * Math.min(1, (long - i) / 8 + 0.3);
      for (let d = -Math.round(half * 1.5); d <= half; d++) {
        const heat = Math.abs(d) / (half * 1.3) + (vnoise(i / 5 - t * 9, d / 3, 412) - 0.5) * 0.7;
        if (heat > 1) continue;
        P.glow(x0 + i, Math.round(mid + d), heat < 0.3 ? [1, 0.96, 0.76] : heat < 0.6 ? [1, 0.76, 0.3] : heat < 0.85 ? [0.98, 0.48, 0.16] : [0.78, 0.22, 0.12], 1);
      }
    }
  }

  function bowl(f, s, A, t, v, n) {
    const C = A.bowl, P = f.at(1), late = n >= 23;
    f.camera(0);
    A.cam = 0;
    if (late) {
      D.drawStars(f, t, A.stars, 0.5);
      D.overcast(f);
    } else D.shine(f, 96, s.track('sunY', n === 1 ? 92 : 62 - n * 3, 3), { r: 11, halo: 140 });
    D.drift(f, t, C.clouds, 0.1, 2, { y: 66, reveal: late ? 0.5 : 0.9 });
    f.layer(C.mount, 0.3, { x: -50, y: 12 });
    f.layer(C.back, 1, { x: -40 });
    for (const [x, y] of [[270, 176], [284, 180], [424, 164]]) D.place(f, C.cypress, x, y);
    D.place(f, C.oak, 366, 176);
    D.flock(P, t, 5, 84, 0x5c5474);
    f.layer(C.wall, 1, { x: -40 });
    D.place(f, C.tent, 170, 214);

    const glory = s.track('glory', n === 6 ? 0.35 : n === 23 ? (v > 2.4 ? 0.8 : 0.2) : n === 24 ? 1 : 0, 2.2);
    A.glory = glory;
    D.drawCloud(P, t, 150, 150, 64, 19 + Math.round(glory * 5), late ? glory : 0);
    if (glory > 0.02) f.light(170, 156, 90 + glory * 90, glory, 1);
    const run = n === 24 ? smooth((v - 0.5) / 1.3) : 0, stream = n === 24 ? 1 - 0.45 * smooth((v - 5) / 3) : 0;
    A.blaze = s.track('yard', n === 24 && v > 1.6 ? 1 : late ? 0.3 : 0.1, 0.8);
    A.smoke = D.drawAltar(f, t, C.altar, YARD[0], YARD[1], A.blaze);
    if (A.blaze > 0.5) {
      D.fire(P.as('fire'), t, YARD[0], YARD[1] - 18, 13, Math.round(46 * A.blaze), 1);
      f.light(YARD[0], YARD[1] - 24, 170, A.blaze, 1);
    }

    // Aaron, his sons and Moses, on the floor of the court
    D.drawCrowd(f, s, A.mem, 'sons', 4, (i) => {
      const [x, y] = [[250, 230], [238, 222], [226, 230], [214, 224]][i], [key, who] = SONS[i];
      const inside = n === 1 && v < 0.8 + i * 0.4;
      const bow = n === 24 && v > 2.6 + i * 0.2 ? { pose: 'kneel', look: 'down', hand: [9, -4] } : {};
      return { who, figure: key, x: inside ? 230 : x, y, scale: 1, cloth: LINEN, turban: WRAP, ...D.idle(t, i + 60, 1), ...bow };
    }, { dur: 1.8 });
    const wave = Math.round(Math.sin(v * 1.6) * 2);
    let aaron = { x: n === 1 && v < 0.6 ? 236 : 268, hand: n === 2 && v > 1.5 ? [4, -15] : n === 3 && v > 0.8 ? [8, -19 + wave] : null };
    let moses = { x: 296, dir: -1, hand: n === 1 ? [7, -19 + wave] : n === 2 ? [8, -14 + wave] : n === 6 && v > 0.8 ? [8, -22] : null };
    if (n === 4 || n === 5) moses.dir = 1;
    if (late) {
      const bless = n === 23 && v > 2.2 ? [8, -21 + wave] : null;
      aaron = { x: n === 23 && v < 0.8 ? 238 : 290, hand: bless };
      moses = { x: n === 23 && v < 0.4 ? 236 : 268, dir: 1, hand: bless };
      if (n === 24 && v > 2.4) {
        Object.assign(aaron, { pose: 'kneel', look: 'down', hand: [9, -4] });
        Object.assign(moses, { pose: 'kneel', look: 'down', hand: [9, -4] });
      }
    }
    D.drawCast(f, s, A.mem, {
      baaron: D.highPriest({ person: 'aaron', name: 'aaron', scale: 1, y: 233, dir: 1, ...aaron }),
      bmoses: { person: 'moses', scale: 1, y: 235, hold: moses.pose ? null : 'staff', look: n === 6 ? 'up' : 'ahead', ...moses },
    }, { baaron: 236, bmoses: 296 }, { walk: () => ({ pace: 22, max: 3 }), wind: 0.5 });
    if (run > 0) {
      drawStream(P.as('fire'), t, run, stream);
      f.light(DOOR[0] + 40, 180, 130, stream, 1);
    }

    f.layer(C.slopes, 1, { x: -40 });
    D.place(f, C.broom, 24, 196);
    D.place(f, C.broom, 462, 206);
    const beast = (key, B, x, from, ref) => {
      const show = s.track(key, n >= ref && n <= 6 ? 1 : 0, 1.4), come = s.track(`${key}X`, n >= ref ? x : from, 2.6);
      const at = Math.round(come), walking = Math.abs(come - x) > 1;
      D.drawBeast(f, B, at, Math.round(rim(at)) + 14, { dir: Math.sign(x - from), pose: D.gait(t, walking), name: key.slice(1), show });
    };
    beast('bram', C.ram, 344, 392, 2);
    beast('bgoat', C.goat, 376, 424, 3);
    beast('bbullock', C.bull, 124, 76, 4);
    const young = (key, kind, x, ref) => {
      const show = s.track(key, n >= ref && n <= 6 ? 1 : 0, 1.4);
      const at = Math.round(s.track(`${key}X`, n >= ref ? x : x + 40, 2.6));
      if (show > 0.02) D.creature(f.at(1, { reveal: show }), kind, at, Math.round(rim(at)) + 20, { dir: -1, frame: t * 2 });
    };
    young('calfA', 'calf', 314, 2);
    young('calfB', 'calf', 404, 3);
    young('lambB', 'sheep', 428, 3);

    D.drawCrowd(f, s, A.mem, 'folk', 64, (i) => {
      const left = i % 2 === 0, close = n >= 5, u = h2(i, 51), deep = h2(i, 52);
      const x = Math.round(left ? 14 + u * (close ? 142 : 86) : 466 - u * (close ? 122 : 74));
      const y = Math.round(Math.min(262, rim(x) + (close ? 22 : 12) + deep * (close ? 34 : 56)));
      const one = { x, y, scale: 1, ...D.idle(t, i, left ? 1 : -1) };
      if (n === 23 && v > 2.8) Object.assign(one, { look: 'up', dir: left ? 1 : -1 });
      if (n === 24) {
        const falls = 2.8 + u * 1.6;
        Object.assign(one, { dir: left ? 1 : -1 }, v < falls ? { look: 'up', hand: v > 1.2 && i % 3 ? [7, -20] : null } : { pose: 'kneel', look: 'down', hand: [9, -4] });
      }
      return one;
    }, { dur: 3.4 });
    D.drawCrowd(f, s, A.mem, 'elders', 5, (i) => {
      if (n > 6) return null;
      const [x, y] = [[356, 246], [370, 254], [342, 256], [386, 248], [328, 262]][i], wait = n === 1 && v < 0.5;
      const hand = n === 3 && v > 2 && i < 2 ? { dir: 1, hand: [7, -17] } : {};
      return { who: ELDERS[i], old: true, x: wait ? x + 44 : x, y: wait ? y - 22 : y, scale: 1, ...D.idle(t, i + 80, -1), ...hand };
    }, { dur: 3 });
    const giver = n >= 4 && n <= 6 && { person: 'ruth', cloth: [0xf09858, 0xc86c3c, 0x884430], x: v < 0.3 && n === 4 ? 110 : 164, y: 256, scale: 1, dir: 1, held: (Q, x, y, dir) => D.drawVessel(Q, x + dir * 4, y, 5, 1) };
    D.drawCast(f, s, A.mem, { giver: giver || null }, { giver: 110 }, { walk: () => ({ pace: 24, max: 3 }) });
    D.windGrass(P, t, [0, 480, 170, 267], [0xe8f4a8, 0x90c460], { count: 120, seed: 413, on: (x, y) => y > rim(x) + 8 });
  }

  // ==== the mound, with the altar on it and the ramp climbing from the left
  const ramp = (x) => 240 - 48 * smooth((x - 80) / 160) + 38 * smooth((x - 424) / 100) + Math.sin(x / 19) * 0.8;
  const ALTAR = [332, 205], LEFT = 262, RIGHT = 406, TOP = ALTAR[1] - 60, OUTSIDE = [566, 208];

  function paintMound(k) {
    const cliffs = k.layer(620, 180), wood = k.layer(720, 220), floor = k.layer(720, 270), wall = k.layer(720, 270), mound = k.layer(720, 270), clouds = k.layer(900, 70);
    D.paintRange(cliffs, { ridge: D.ridge(421, 88, 62, 84, 0.5), cols: [0xc4dce4, 0x90b4cc, 0x6488b0, 0x486890], foot: 0xdce8d8, grain: 24, light: -1, seed: 422 });
    D.paintLand(wood, { top: 0, line: (x) => 142 + Math.sin(x / 58) * 10 + Math.sin(x / 21) * 3, cols: [0xacd080, 0x7cb060, 0x589058, 0x407450], marks: [['grass', 8, [0xcce890, 0x84b460, 0x3c6c48]]], seed: 423 });
    D.paintLand(floor, { top: 0, line: (x) => 178 + Math.sin(x / 60) * 2, cols: GRASS, marks: TURF, seed: 424 });
    D.paintHangings(wall, 0, 540, 190, 36, 40);
    const worn = (x, y, p) => (x < 480 ? D.trail(x, y, ramp(x - 40) + 14 + Math.sin(x / 37) * 2, 11 + p * 2, DUST, 425) : null);
    D.paintLand(mound, { top: 0, line: (x) => ramp(x - 40), cols: [0xc4dc7c, 0x8cc05c, 0x60a04c, 0x448444, 0x2c5c3c], marks: TURF, over: worn, seed: 426 });
    D.paintCloud(clouds, 'cumulus', 427, [0xffffff, 0xf4f4f4, 0xd4e0f0, 0xacc0e0], 0.4);
    return {
      cliffs, wood, floor, wall, mound, clouds, altar: D.paintAltar(k, 88),
      tamarisk: D.paintPlant(k, 'tamarisk', 428, 1.9, [0xfcd8dc, 0xeca8bc, 0xc87c9c, 0x94587c, 0x60405c]),
      cypress: D.paintPlant(k, 'cypress', 429, 1.4), oak: D.paintPlant(k, 'oak', 430, 0.8),
      bull: D.beasts(k, 'cow', COW, 2), ram: D.beasts(k, 'sheep', WOOL, 2), goat: D.beasts(k, 'goat', GOAT, 2),
      calf: D.beasts(k, 'cow', CALF, 1), lamb: D.beasts(k, 'sheep', WOOL, 1),
    };
  }

  // Aaron at the altar: [x, facing, hand, what he holds].
  function aaronAt(n, v) {
    const lay = (from, held) => [LEFT, 1, v > from ? [9, -26] : [7, -15], v < from + 1.4 ? held : null];
    const round = (from) => [v < from ? LEFT : RIGHT, v > from + 3 ? -1 : 1, [8, -21], dish(0)];
    const slay = [LEFT - 4, -1, v > 2 ? [9, -13] : null, null];
    switch (n) {
      case 7: return [v < 2.2 ? 132 : LEFT, v < 2.2 ? -1 : 1, null, null];
      case 9: return v < 2 ? [LEFT, -1, [9, -14], null] : [LEFT, 1, v < 4 ? [9, -27] : [9, -11], v < 4 ? null : dish(0)];
      case 10: return lay(1.4, dish(1, true));
      case 11: return [LEFT, 1, null, null];
      case 12: return round(1.6);
      case 13: return [LEFT, 1, [9, Math.round(-20 - 6 * Math.sin(v * 1.5))], Math.cos(v * 1.5) > 0 ? shoulder : null];
      case 14: return lay(2.6, shoulder);
      case 17: return v < 1.8 ? [LEFT, -1, [9, -15], null] : [LEFT, 1, [9, -26], null];
      case 18: return v < 3.6 ? slay : round(3.6);
      case 19: return [LEFT, -1, v > 2.4 ? [8, -15] : null, null];
      case 20: return lay(2.4, v > 1 ? richShoulder : shoulder);
      case 21: return [LEFT, 1, [8 + Math.round(Math.sin(v * 2) * 3), -23], shoulder];
      case 22: return v < 4 ? [LEFT, -1, v > 0.6 ? [8, Math.round(-23 + Math.sin(v * 1.5) * 1.5)] : null, null] : [150, -1, null, null];
      default: return slay;
    }
  }

  // The four sons: x for Nadab and Abihu in the near lane, Eleazar and Ithamar in the far one, and what each brings.
  function sonsAt(n, v) {
    const wait = [{ x: 112 }, { x: 82 }, { x: 430, dir: -1 }, { x: 456, dir: -1 }];
    const bring = (i, x, held, gone) => { wait[i] = { x: v < 0.4 ? wait[i].x : x, dir: 1, hand: [8, -16], held: gone && v > gone ? null : held }; };
    if (n === 9) bring(0, 224, dish(0), 4);
    if (n === 12) bring(0, 224, dish(0), 1.6);
    if (n === 13) {
      bring(0, 224, shoulder, 3);
      bring(1, 186, shoulder);
    }
    if (n === 14) {
      wait[1] = { x: 122, dir: 1, pose: 'kneel', look: 'down', hand: [9, Math.round(-8 + Math.sin(v * 4) * 2)], held: shoulder };
      bring(0, 218, shoulder, 2.4);
    }
    if (n === 17) bring(0, 220, dish(1));
    if (n === 18) wait[2] = { x: 432, dir: -1, hand: [8, -16], held: v > 2.6 && v < 5 ? dish(0) : null };
    if (n === 19) {
      bring(0, 220, dish(1, true));
      bring(1, 178, dish(1));
      wait[3] = { x: 456, dir: -1, hand: [8, -16], held: dish(1) };
    }
    if (n === 20) bring(0, 220, dish(1 - smooth(v - 0.6)));
    if (n === 21) wait.forEach((one, i) => { if (v > 0.6 + i * 0.3) one.look = 'up'; });
    if (n === 22) wait.forEach((one, i) => { if (v > 1.2 + i * 0.3) Object.assign(one, { look: 'down', hand: [4, -15] }); });
    return wait;
  }

  function mound(f, s, A, t, v, n) {
    const C = A.mound, P = f.at(1);
    const cam = Math.round(s.track('camM', n === 11 ? 140 : 0, 2.4));
    A.cam = cam;
    f.camera(cam);
    D.shine(f, n <= 14 ? 150 : 84, s.track('sunM', n <= 14 ? 40 : n <= 20 ? 66 : 96, 3), { r: 11, halo: 130 });
    D.drift(f, t, C.clouds, 0.1, 2, { y: 44, reveal: 0.95 });
    f.layer(C.cliffs, 0.3, { x: -40, y: 12 });
    f.layer(C.wood, 1, { x: -40 });
    for (const [x, y] of [[176, 158], [198, 162], [596, 160]]) D.place(f, C.cypress, x, y);
    D.place(f, C.oak, 34, 162);
    D.flock(P, t, 5, 78, 0x5c5878);
    f.layer(C.floor, 1, { x: -40 });
    f.layer(C.wall, 1, { x: -40 });
    D.place(f, C.tamarisk, 462, 204);

    // outside the camp, beyond the end of the linen wall
    A.beyond = s.track('beyond', n < 11 ? 0 : n === 11 ? 1 : 0.35, 2.2);
    if (A.beyond > 0.02 && cam > 0) {
      D.fire(P.as('fire'), t, OUTSIDE[0], OUTSIDE[1], 14, Math.round(38 * A.beyond), 1);
      f.light(OUTSIDE[0], OUTSIDE[1] - 12, 110, A.beyond, 1);
    }
    D.drawCrowd(f, s, A.mem, 'burners', 2, (i) => (n === 11 ? {
      who: i ? 'gideon' : 'boaz', cloth: i ? [0x58a898, 0x387c74, 0x20504c] : [0xf0c060, 0xc08c3c, 0x805c30], x: v < 0.5 ? 536 + i * 60 : 540 + i * 52, y: 212 + i * 2, scale: 1,
      dir: i ? -1 : 1, hand: [8, Math.round(-13 + Math.sin(t * 2 + i) * 3)],
    } : null), { dur: 1.5 });
    D.drawCrowd(f, s, A.mem, 'people', 26, (i) => {
      const left = i % 3 > 0, x = Math.round(left ? 12 + h2(i, 45) * 124 : 442 + h2(i, 45) * 32), y = Math.round(200 + h2(i, 46) * (left ? 16 : 6));
      const bow = n === 22 && v > 1 + h2(i, 47) ? { look: 'down', hand: [4, -15], dir: 1 } : {};
      return { x, y, scale: 1, ...D.idle(t, i, left ? 1 : -1), ...bow };
    });
    f.layer(C.mound, 1, { x: -40 });

    // the altar and its fire
    const fed = { 10: 1.4, 13: 1, 14: 2.8, 15: 4, 16: 3.4, 17: 2, 20: 2.6 }[n];
    const blaze = s.track('blaze', fed !== undefined && v > fed ? (n === 20 ? 1 : 0.8) : n < 10 ? 0.12 : n >= 21 ? 0.6 : 0.38, 1.4);
    const sons = sonsAt(n, v).map((one, i) => ({ person: SONS[i][1], name: SONS[i][0], figure: SONS[i][0], scale: 2, dir: 1, cloth: LINEN, turban: WRAP, ...one }));
    const walk = { walk: () => ({ pace: 60, max: 3 }), wind: 0.5 };
    D.drawCast(f, s, A.mem, { eleazar: sons[2], ithamar: sons[3] }, { eleazar: 430, ithamar: 456 }, { ...walk, feet: (x) => Math.round(ramp(x)) + 8 });
    A.blaze = blaze;
    A.smoke = D.drawAltar(f, t, C.altar, ALTAR[0], ALTAR[1], blaze);
    if (s.reached('9:9')) {
      const wet = n === 9 ? smooth((v - 2.4) / 1.2) : 1;
      for (const x of [ALTAR[0] - 43, ALTAR[0] + 41]) P.rect(x, TOP + 1, 3, Math.round(6 * wet), BLOOD);
    }

    const beast = (key, B, x, ref, from) => {
      const show = s.track(key, n === ref ? 1 : 0, 1.4);
      if (show < 0.02) return;
      const at = Math.round(x + from * (1 - s.p(`9:${ref}`, 2))), lain = n > ref || (n === ref && v > 3.4);
      D.drawBeast(f, B, at, Math.round(ramp(at)) + 15, { dir: from < 0 ? 1 : -1, pose: lain ? 'down' : D.gait(t, n === ref && v < 1.8), name: key, show });
    };
    beast('calf', C.calf, 208, 8, -60);
    beast('ram', C.ram, 198, 12, -20);
    beast('goat', C.goat, 200, 15, -60);
    beast('lamb', C.lamb, 160, 16, -50);
    beast('yearling', C.calf, 212, 16, -60);
    beast('bullock', C.bull, 186, 18, -50);
    if (n === 14) {
      D.drawVessel(P, 146, Math.round(ramp(146)) + 9, 14, 0);
      for (let i = 0; i < 6; i++) P.rect(Math.round(134 + D.mod(i * 9 + t * 6, 24)), Math.round(ramp(146)) + 8 - Math.round(3 * Math.abs(Math.sin(t * 3 + i))), 2, 1, 0xd4f4ff);
    }

    const [ax, dir, hand, held] = aaronAt(n, v);
    const aaron = D.highPriest({ name: 'aaron', scale: 2, x: ax, dir, hand, held, look: n === 21 ? 'up' : n === 8 || n === 15 || n === 16 ? 'down' : 'ahead' });
    const moses = {
      x: n === 7 ? 90 : 40, dir: 1, scale: 2, hold: 'staff', look: n === 21 ? 'up' : 'ahead',
      hand: n === 7 && v > 0.6 ? [8, Math.round(-22 + Math.sin(v * 2))] : n === 10 && v > 2 ? [7, -14] : null,
    };
    if (n === 7) Object.assign(sons[0], { x: 60 }) && Object.assign(sons[1], { x: 34 });
    D.drawCast(f, s, A.mem, { nadab: sons[0], abihu: sons[1], moses, aaron }, { nadab: 60, abihu: 34, moses: 90, aaron: 132 }, { ...walk, feet: (x) => Math.round(ramp(x)) + 17 });

    if (n === 9 && v > 4.4) for (let j = 0; j < 22; j++) P.rect(292 + Math.round(Math.sin(j / 4 + t * 5) * 0.8), 188 + j, 2, 1, D.mod(j - Math.floor(t * 14), 5) ? BLOOD : 0xc04840);
    if ((n === 12 && v > 2) || (n === 18 && v > 4)) {
      const over = v > (n === 12 ? 4.6 : 6.6);
      sprinkle(P, t, over ? 390 : 286, 168, over ? 356 : 312, 160, [BLOOD, 0xc04840]);
    }
    if (n === 17 && v > 2) for (let i = 0; i < 26; i++) {
      const u = D.mod(t * 0.5 + h2(i, 65), 1);
      P.glow(Math.round(ALTAR[0] + (h2(i, 66) - 0.5) * (20 + u * 50)), Math.round(TOP - 4 - u * 50), [1, 0.9, 0.6], 1 - u * 0.5);
    }
    if (n === 21) f.light(LEFT + 20, 160, 80, 0.7 * smooth(v / 2), 1);
    D.windGrass(P, t, [cam - 5, cam + 485, 222, 267], [0xe8f4a8, 0x8cc460], { count: 90, seed: 431, on: (x, y) => y > ramp(x) + 28 });
  }

  D.scene({
    id: 'altar-fire',
    textArea: 'top',
    verses: {
      '9:1': 'The eighth morning. In a green bowl of the hills Moses calls Aaron and his sons out of the tent, and the elders come down.',
      '9:2': 'He tells Aaron what to bring for himself, and a young calf and a ram are led down.',
      '9:3': 'Aaron turns to the elders with a word for the people, and a goat, a calf and a lamb are brought.',
      '9:4': 'A bullock comes down the other slope, and a woman with a dish of flour and oil.',
      '9:5': 'The whole congregation draws near on both hillsides and stands before the LORD.',
      '9:6': 'Moses lifts his hand toward the tent, and the cloud over it begins to brighten.',
      '9:7': 'Moses points to the altar on its mound, and Aaron goes up the ramp alone.',
      '9:8': 'The calf for his own sin is led up to him. He lays his hand on it, and it sinks down.',
      '9:9': 'His son brings the bowl. Aaron touches the horns of the altar, and pours out the rest at its foot.',
      '9:10': 'He lays the fat on the altar, and the fire leaps up.',
      '9:11': 'Beyond the end of the linen wall, outside the camp, two men burn what is left.',
      '9:12': 'The ram lies still. Aaron takes the bowl from his son and goes round the altar, sprinkling it.',
      '9:13': 'His sons climb the ramp with the pieces, and he lays them one by one on the fire.',
      '9:14': 'At the foot of the ramp a son washes the last of it in a bronze basin, and that is burned too.',
      '9:15': 'Now the people’s offering: the goat is led up the ramp, as the calf was before.',
      '9:16': 'A calf and a lamb come up together, and the fire rises again.',
      '9:17': 'Aaron takes a handful of flour from the dish, and it goes up from the altar in sparks.',
      '9:18': 'The bullock is brought for the peace offering, and Aaron goes round the altar once more.',
      '9:19': 'His sons carry up the fat in bronze dishes, one behind the other.',
      '9:20': 'The fat is set upon the breasts, and it burns with the tallest flame of the day.',
      '9:21': 'In the evening light Aaron waves the breast and the shoulder before the LORD.',
      '9:22': 'He lifts his hand toward the people and blesses them, and comes down the ramp.',
      '9:23': 'Dusk. Moses and Aaron come out of the tent and bless the people, and the cloud fills with glory.',
      '9:24': 'Fire runs out from the tent and falls upon the altar. The people shout, and go down on their faces.',
    },
    setup(k) {
      return { mem: {}, stars: D.makeStars(110, 520, 120), bowl: paintBowl(k), mound: paintMound(k) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), 160, 2.5);
      f.haze = 0.08;
      f.wash = 0.45;
      ({ bowl, mound })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = num(s.cur), high = placeOf(n) === 'mound', [x, y] = A.smoke;
      D.rise(f, t, Math.round(x - A.cam), y, high ? 7 : 3, 0.25 + A.blaze * 0.6, high ? 44 : 26, n >= 21 ? 0xe8a8a0 : 0xece4e4);
      if (high && A.beyond > 0.05 && A.cam > 60) D.rise(f, t, OUTSIDE[0] - A.cam, OUTSIDE[1] - 30, 5, A.beyond, 30, 0xb8acb8);
      if (!high && A.glory > 0.05) D.shaft(f, t, 160, 0, 0.45 * A.glory, { spread: 34, lean: 6, color: 0xfff0c0 });
    },
  });
})(globalThis.Diorama);
