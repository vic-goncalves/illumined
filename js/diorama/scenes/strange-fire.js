// Leviticus 10. Nadab and Abihu offer strange fire and die before the LORD; Aaron holds his peace.
// Its own: the court seen between the drawn curtains of its gate; two brothers carried in their coats up a long
// hillside in the afterglow; and a night by the altar under a snow mountain and a full moon.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp } = D;
  const smooth = (u) => D.smooth(clamp(u, 0, 1));
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (n) => (n <= 4 ? 'gate' : n <= 6 ? 'hill' : n <= 11 ? 'gate' : 'moonlit');

  const SKIES = {
    coral: { cols: [0x483c94, 0x9c5498, 0xec7878, 0xffac68, 0xffe49c], amb: [1.02, 0.88, 0.84] },
    ash: { cols: [0x3c3878, 0x74508c, 0xb86c84, 0xe49878, 0xfcd094], amb: [0.88, 0.78, 0.84] },
    rose: { cols: [0x30327c, 0x6c4c98, 0xc8649c, 0xfc948c, 0xffd49c], amb: [0.92, 0.78, 0.9] },
    blue: { cols: [0x10205c, 0x203c84, 0x3c60a4, 0x7088bc, 0xb8a8c0], amb: [0.66, 0.68, 0.94] },
    moon: { cols: [0x0c2458, 0x144078, 0x246494, 0x4c90ac, 0x98c4c0], amb: [0.7, 0.8, 0.98] },
    clear: { cols: [0x143470, 0x205490, 0x3c80ac, 0x74acbc, 0xc0dccc], amb: [0.84, 0.9, 1] },
  };
  const skyOf = (n) => (n <= 2 ? 'coral' : n <= 4 ? 'ash' : n <= 6 ? 'rose' : n <= 11 ? 'blue' : n <= 19 ? 'moon' : 'clear');

  const LINEN = [0xfffaf0, 0xe8e0d4, 0xb4acb0], WRAP = [0xfffaf0, 0xc8c0c4];
  const DUST = [0xe8b890, 0xcc9470, 0xa87458];
  const TURF = [['grass', 11, [0xdcec9c, 0x90bc5c, 0x3c7044]], ['stone', 0.5, [0xf0e4d8, 0xb8a8a4, 0x746870]], ['grass', 2, [0xffe0ec, 0xe088b0, 0x4c7040]]];
  const TEAL = [0x58b0a4, 0x3c847c, 0x24545c], OCHRE = [0xf0b858, 0xc4843c, 0x845430];
  const priest = (person, name, more) => ({ person, name, figure: name, cloth: LINEN, turban: WRAP, ...more });

  // ---- what is carried
  const meat = (P, x, y, dir) => D.drawVessel(P, x + dir * 7, y, 9, 1);
  function flatLoaf(P, x, y, half) {
    for (let i = -half; i <= half; i++) {
      P.put(x + i, y - 1, Math.abs(i) === half ? 0xb87840 : i % 4 ? 0xf4c880 : 0x9c5c34);
      P.put(x + i, y, Math.abs(i) === half ? 0x7c4c30 : 0xc48448);
    }
  }
  const loaves = (P, x, y, dir) => {
    for (let j = 0; j < 4; j++) flatLoaf(P, x + dir * 7 + (j % 2), y - 1 - j * 2, 8 - (j >> 1));
    D.drawVessel(P, x + dir * 7, y + 2, 10, 0);
  };
  const morsel = (P, x, y, dir) => flatLoaf(P, x + dir * 2, y, 4);
  function shoulder(P, x, y, dir) {
    for (let i = -4; i <= 15; i++) {
      const half = i > 10 ? 1 : Math.round(5.5 * Math.sqrt(Math.max(0.05, 1 - ((i - 3) / 8) ** 2)));
      for (let d = -half; d <= half; d++) P.put(x + dir * i, y - 3 + d, i > 10 ? 0xfff0d8 : d < -half * 0.5 ? 0xf0b09c : d < half * 0.4 ? 0xb85048 : 0x7c3038);
    }
  }

  // ==== the gate: its curtains drawn aside, and between them the tent before the west
  const FAR = 150, DOOR = [240, 172], YARD = [334, 212];
  const BROTHERS = [[204, 198], [278, 198]];
  const STRIPES = [
    [0x7090e0, 0x4860b8, 0x303c88, 0x20265c], [0xb070c8, 0x844898, 0x5c3074, 0x381e50],
    [0xf06860, 0xc03c48, 0x882838, 0x541c30], [0xfff0dc, 0xe0c8c0, 0xb098a8, 0x74668c],
  ];

  function paintCurtains(L) {
    const inner = (y) => (y < 152 ? 132 - 78 * smooth(y / 152) : 54 + 28 * smooth((y - 152) / 110));
    for (const side of [0, 1]) for (let y = 0; y < 270; y++) {
      const edge = Math.round(inner(y) + Math.sin(y / 17 + side * 2) * 1.5);
      for (let x = 0; x <= edge; x++) {
        const u = x / edge, stripe = Math.floor(u * 9), across = u * 9 - stripe;
        const fold = Math.sin(across * Math.PI) * 1.5, slack = (vnoise(u * 9, y / 26, 501 + side) - 0.5) * 1.2;
        let tone = 2.5 - fold - slack - (u > 0.9 ? 0.8 : 0) + (Math.abs(y - 152) < 12 ? 0.7 : 0);
        const cols = STRIPES[stripe % 4], flower = stripe % 4 === 1 && D.mod(y, 18) < 4 && Math.abs(across - 0.5) < 0.24;
        if (y > 262) tone += 0.6;
        let c = cols[clamp(Math.floor(tone + bayer(x, y) * 0.7), 0, 3)];
        if (flower) c = 0xe8b050;
        if (x === edge) c = 0xffd8a0;
        if (y >= 149 && y <= 155) c = [0xffdc88, 0xe0a848, 0xc08038, 0x8c5834][clamp(Math.floor((y - 149) / 2 + (x % 4 === 0 ? 1 : 0)), 0, 3)];
        L.put(side ? 479 - x : x, y, c);
      }
    }
  }

  function paintGate(k) {
    const range = k.layer(600, 170), land = k.layer(560, 270), walls = k.layer(560, 270), curtains = k.layer(480, 270), clouds = k.layer(900, 70);
    const rough = D.ridge(511, 122, 34, 64, 0.55);
    D.paintRange(range, {
      ridge: (x) => Math.max(10, rough(x) - 66 * Math.exp(-(((x - 236) / 60) ** 2)) - 44 * Math.exp(-(((x - 396) / 50) ** 2))),
      cols: [0xe89ca8, 0xb46c94, 0x7c4c84, 0x503868], foot: 0xf0b498, grain: 24, light: 1, seed: 512,
    });
    D.paintLand(land, {
      top: 0, line: (x) => 138 + Math.sin(x / 50) * 3, cols: [0xd8d488, 0xa8bc64, 0x7c9c50, 0x5c8048, 0x42643c], marks: TURF, seed: 513,
      over: (x, y, p) => (y > 160 ? D.trail(y * 2, x, 280 + Math.sin(y / 15) * 4, 20 + p * 54, DUST, 514) : null),
    });
    D.paintCourtWalls(walls, FAR);
    D.paintCloud(clouds, 'bars', 515, [0xffe0b0, 0xfcac90, 0xd07c98, 0x8c5c94], 0.4);
    paintCurtains(curtains);
    return { range, land, walls, clouds, curtains, front: D.paintTentFront(k), altar: D.paintAltar(k, 46), palm: D.paintPlant(k, 'date', 516, 0.7) };
  }

  // Fire leaping out of the door and down upon one of them; `run` is how far it has come.
  function drawLeap(P, t, to, run, k) {
    const [x0, y0] = [DOOR[0], 138], rows = to[1] - y0;
    for (let i = 0; i <= rows * run; i++) {
      const u = i / rows, mid = x0 + (to[0] - x0) * Math.sqrt(u) + Math.sin(i / 7 - t * 8) * 2;
      const half = (4 + vnoise(i / 6 - t * 6, 3, 517) * 5 + u * 5) * k;
      for (let d = -Math.round(half * 1.3); d <= half * 1.3; d++) {
        const heat = Math.abs(d) / (half * 1.3 + 0.1) + (vnoise(i / 5 - t * 9, d / 3, 518) - 0.5) * 0.7;
        if (heat > 1) continue;
        P.glow(Math.round(mid + d), y0 + i, heat < 0.35 ? [1, 0.96, 0.78] : heat < 0.62 ? [1, 0.76, 0.3] : heat < 0.85 ? [0.98, 0.46, 0.16] : [0.78, 0.2, 0.14], 1);
      }
    }
  }

  function gate(f, s, A, t, v, n) {
    const C = A.gate, P = f.at(1), night = n >= 7;
    f.camera(0);
    D.overcast(f);
    if (night) D.drawStars(f, t, A.stars, 0.8);
    D.drift(f, t, C.clouds, 0.1, 2, { y: 40, reveal: night ? 0.3 : 0.9 });
    f.layer(C.range, 0.3, { x: -60, y: -6 });
    f.layer(C.land, 1, { x: -40 });
    for (const [x, y] of [[112, 148], [136, 146], [372, 147]]) D.place(f, C.palm, x, y);
    f.layer(C.walls, 1, { x: -40 });
    D.place(f, C.front, DOOR[0], DOOR[1]);

    const glory = s.track('glory', n === 2 ? 1 : n === 8 ? (v > 0.8 ? 1 : 0.3) : n >= 9 ? 0.6 : night ? 0.3 : 0.12, 1.5);
    D.drawCloud(P, t, 240, 116, 50, 23, glory);
    f.light(240, 128, 70 + glory * 80, glory * 0.9, 1);
    A.glory = glory;

    // the edge between the light and the dark, on the floor of the court
    const edge = s.track('edge', n === 10 && v > 0.8 ? 1 : n === 11 ? 0.8 : 0, 2.4);
    if (edge > 0.02) {
      for (let y = 173; y < 240; y++) {
        const half = Math.round(150 * edge * Math.sqrt(Math.max(0, 1 - ((y - 173) / (62 * edge)) ** 2)));
        for (let x = 240 - half; x <= 240 + half; x++) f.blend(x, y, 0xffe8a4, x < 243 - half || x > 237 + half ? 0.6 : 0.26);
      }
      f.light(240, 190, 120, edge * 0.7, 1);
    }

    A.blaze = s.track('yard', night ? 0.2 : 0.4, 2);
    A.smoke = D.drawAltar(f, t, C.altar, YARD[0], YARD[1], A.blaze);

    const lane = { walk: () => ({ pace: 22, max: 4 }), wind: 0.5 };
    // the two brothers, and the fire
    const run = n === 2 ? smooth((v - 0.6) / 0.9) : 0, flame = n === 2 ? 1 - smooth((v - 2.8) / 1.4) : 0;
    const alive = n === 1 || (n === 2 && v < 2);
    const bring = (i, person, name) => priest(person, name, {
      x: n === 1 && v < 0.5 ? (i ? 306 : 176) : BROTHERS[i][0], y: BROTHERS[i][1], scale: 1, dir: i ? -1 : 1, hold: 'censer', fade: 0.7,
      hand: n === 1 && v > 3 ? [8, Math.round(-19 + Math.sin(t * 2 + i))] : [7, -13],
    });
    const down = s.track('fallen', n === 3 || n === 4 || (n === 2 && v > 2) ? 1 : 0, 0.7);
    if (!night && down > 0.02) BROTHERS.forEach(([x, y], i) => {
      D.person(f.at(1, { reveal: down }), x, y, { who: i ? 'seth' : 'son', figure: i ? 'abihu' : 'nadab', pose: 'lie', wear: 'tunic', cloth: LINEN, dir: i ? -1 : 1, blink: true });
      P.rect(x + (i ? -20 : 18), y + 1, 4, 2, 0xe0a848);
    });
    A.censers = alive && !night ? 1 : 0;
    D.drawCast(f, s, A.mem, {
      nadab: alive ? bring(0, 'son', 'nadab') : null, abihu: alive ? bring(1, 'seth', 'abihu') : null,
      mishael: n === 4 ? { person: 'joshua', cloth: TEAL, x: v < 1.2 ? 156 : 184, y: 204, scale: 1, dir: 1, look: 'down', pose: v > 3.4 ? 'kneel' : 'stand', hand: v > 3.4 ? [9, -4] : null } : null,
      elzaphan: n === 4 ? { person: 'gideon', cloth: OCHRE, x: v < 1.2 ? 330 : 300, y: 206, scale: 1, dir: -1, look: 'down', pose: v > 3.8 ? 'kneel' : 'stand', hand: v > 3.8 ? [9, -4] : null } : null,
    }, { nadab: 176, abihu: 306, mishael: 156, elzaphan: 330 }, lane);
    if (run > 0 && flame > 0.02) {
      BROTHERS.forEach((to) => {
        drawLeap(P.as('fire'), t, to, run, flame);
        if (run > 0.9) D.fire(P.as('fire'), t, to[0], to[1] + 2, 13, Math.round(34 * flame), 1);
      });
      f.light(240, 176, 190, flame, 1);
    }

    // the people, on both sides of the court
    D.drawCrowd(f, s, A.mem, 'people', 30, (i) => {
      if (night && n !== 11) return null;
      const left = i % 2 === 0, u = h2(i, 45), w = h2(i, 46);
      if (n === 11) {
        const row = i % 3;
        return { x: Math.round(left ? 134 + u * 74 : 272 + u * 74), y: 206 + row * 9, scale: 1, pose: i % 4 ? 'sit' : 'stand', dir: left ? 1 : -1, look: i % 5 ? 'ahead' : 'up' };
      }
      const one = { x: Math.round(left ? 96 + u * 52 : 354 + u * 34), y: Math.round(194 + w * 34), scale: 1, ...D.idle(t, i, left ? 1 : -1) };
      if (n === 2 && v > 1 + u) Object.assign(one, { x: one.x + (left ? -7 : 7), look: 'ahead', hand: [6, -20], dir: left ? 1 : -1 });
      if (n === 3 && v > 1.5 + u * 2) Object.assign(one, { look: 'down', hand: [4, -15] });
      return one;
    }, { dur: 1.6 });

    // by night: Aaron and the two sons who are left, before the door
    const lifted = Math.round(Math.sin(t * 1.5) * 2);
    const aaron = {
      x: n === 7 ? (v < 0.6 ? 262 : 240) : n === 10 ? 214 : 240, y: 192, dir: n === 11 && Math.sin(v * 0.7) < 0 ? -1 : 1,
      look: n === 8 ? 'up' : 'ahead', pose: n === 8 && v > 2 ? 'kneel' : 'stand',
      hand: n === 9 && v > 0.8 ? [8, -18 + lifted] : n === 10 && v > 1.5 ? [9, -13 + lifted] : n === 11 ? [8, -18 + lifted] : null,
    };
    const eleazar = { x: n === 7 && v < 1 ? 186 : n === 9 && v > 1.4 ? 152 : 206, y: 200, dir: n === 9 && v > 1.4 ? -1 : 1, look: n === 8 ? 'down' : 'ahead', held: n === 9 ? (Q, x, y, dir) => D.drawVessel(Q, x + dir * 3, y, 4, 0) : null };
    const ithamar = { x: n === 7 && v < 1 ? 312 : n === 9 && v > 1 ? 366 : 276, y: 201, dir: n === 9 && v > 1 ? 1 : -1, look: n === 8 ? 'down' : 'ahead', hold: n === 9 ? 'jar' : null, hand: n === 9 ? [3, -19] : null };
    if (night) D.drawCast(f, s, A.mem, {
      naaron: D.highPriest({ person: 'aaron', name: 'aaron', scale: 1, ...aaron }),
      neleazar: priest('eleazar', 'eleazar', { scale: 1, ...eleazar }),
      nithamar: priest('japheth', 'ithamar', { scale: 1, ...ithamar }),
    }, { naaron: 262, neleazar: 186, nithamar: 312 }, lane);

    // near us: Moses, and Aaron, who says nothing
    const near = night ? {
      gmoses: n === 7 ? { person: 'moses', x: 146, y: 246, scale: 2, dir: 1, hold: 'staff', hand: v > 1 ? [8, -20] : null } : null,
    } : {
      gmoses: {
        person: 'moses', x: n === 3 && v > 0.6 ? 214 : 146, y: 246, scale: 2, dir: n === 4 && v < 2 ? -1 : 1, hold: 'staff',
        look: n === 1 || n === 2 ? 'ahead' : n === 3 && v > 4 ? 'down' : 'ahead', hand: n === 3 && v > 1.5 && v < 5 ? [8, -18] : n === 4 && v > 0.6 ? [8, -20] : null,
      },
      gaaron: D.highPriest({
        person: 'aaron', name: 'aaron', x: 296, y: 246, scale: 2, dir: -1, look: n >= 3 ? 'down' : 'ahead',
        hand: n === 2 && v > 1 ? [8, -19] : n === 3 && v > 3 ? [3, -14] : null,
      }),
    };
    D.drawCast(f, s, A.mem, near, { gmoses: 146, gaaron: 296 }, lane);
    if (night) f.light(150, 224, 70, 0.4, 1);
    D.windGrass(P, t, [84, 396, 226, 267], night ? [0xb8d0a0, 0x6c9470] : [0xf4ec9c, 0xa0b45c], { count: 70, seed: 519, on: (x) => Math.abs(x - 240) > 70 });
    f.layer(C.curtains, 1, { x: 0, y: 0 });
  }

  // ==== the hillside outside the camp
  const rise = (x) => 240 - 116 * smooth((x - 40) / 420) + Math.sin(x / 21) * 1.2;
  const REST = [352, 408];

  function paintHill(k) {
    const range = k.layer(600, 160), plain = k.layer(560, 270), hill = k.layer(560, 270), clouds = k.layer(900, 70);
    D.paintRange(range, { ridge: D.ridge(521, 82, 48, 88, 0.5), cols: [0xf4b0a8, 0xc07c9c, 0x885890, 0x584074], foot: 0xf8c8a4, grain: 24, light: -1, seed: 522 });
    D.paintLand(plain, { top: 0, line: (x) => 150 + Math.sin(x / 60) * 3, cols: [0xe0c890, 0xb4b070, 0x8c985c, 0x6c804c], marks: [['grass', 7, [0xe4d898, 0xa4ac64, 0x5c7848]]], seed: 523 });
    D.paintLand(hill, {
      top: 0, line: (x) => rise(x - 40), cols: [0xc8cc70, 0x94b058, 0x68904c, 0x4c7444, 0x34583c], marks: TURF, seed: 524,
      over: (x, y, p) => D.trail(x, y, rise(x - 40) + 23 + Math.sin(x / 33) * 2, 7 + p * 3, DUST, 525),
    });
    D.paintCloud(clouds, 'cirrus', 526, [0xffd8b0, 0xfc9c98, 0xc070a0, 0x805498], 0.45);
    return {
      range, plain, hill, clouds, acacia: D.paintPlant(k, 'acacia', 527, 1.6), broom: D.paintPlant(k, 'broom', 528, 1.1),
      camp: D.paintCamp(k, [[0x8c6458, 0x64484c, 0x443440], [0xa87c64, 0x785654, 0x503c48]]),
    };
  }

  // Someone wrapped in his own coat, slung between two bearers, or lying where he was laid.
  function drawWrapped(P, x0, y0, x1, y1, sag) {
    const long = x1 - x0;
    for (let i = 0; i <= long; i++) {
      const u = i / long, body = Math.sin(clamp((u - 0.06) / 0.88, 0, 1) * Math.PI) ** 0.45, top = Math.round(y0 + (y1 - y0) * u + Math.sin(u * Math.PI) * sag - body * 4);
      const thick = Math.round(2 + body * (u > 0.72 ? 10 : 8));
      for (let j = 0; j <= thick; j++) {
        const fold = Math.sin(i / 3.2 + j * 0.5) * 0.5, tone = (j / thick) * 2.4 + fold + bayer(x0 + i, j) * 0.6;
        P.put(x0 + i, top + j, j === thick ? 0x746488 : [0xfffaf0, 0xecdcd4, 0xc0acb8, 0x9080a0][clamp(Math.floor(tone), 0, 3)]);
      }
    }
  }

  function hillside(f, s, A, t, v, n) {
    const C = A.hill, P = f.at(1);
    f.camera(0);
    D.overcast(f);
    D.drawStars(f, t, A.stars, n === 6 ? 0.5 : 0.2);
    D.drift(f, t, C.clouds, 0.1, 2, { y: 36, reveal: 0.9 });
    f.layer(C.range, 0.3, { x: -50, y: 6 });
    f.layer(C.plain, 1, { x: -40 });
    D.drawCamp(f, t, C.camp, 122, 190, 1, s.track('campDark', n === 6 ? 0.7 : 0.35, 3), (i) => n === 6 && h2(i, 12) * 5 < v);
    D.flock(P, t, 5, 92, 0x5c4474);
    f.layer(C.hill, 1, { x: -40 });
    D.place(f, C.acacia, 404, Math.round(rise(404)) + 7);
    D.place(f, C.broom, 250, Math.round(rise(250)) + 6);
    f.light(300, 150, 130, 0.35, 1);

    D.drawCrowd(f, s, A.mem, 'mourners', 34, (i) => {
      if (n !== 6) return null;
      const knot = [84, 150, 206, 262][i % 4], x = Math.round(knot + (h2(i, 55) - 0.5) * 50), come = v < 0.3;
      const y = Math.round(rise(x)) + 6 + Math.round(h2(i, 56) * 12), low = v > 2.5 + h2(i, 57) * 2;
      return {
        x: come ? x - 26 : x, y: come ? y + 5 : y, scale: 1, dir: 1, look: 'down', pose: low && i % 3 === 0 ? 'kneel' : 'stand',
        hand: low ? [4, i % 3 === 0 ? -11 : Math.round(-19 + Math.sin(t * 1.4 + i))] : null,
      };
    }, { dur: 2.6 });

    const feet = (x) => Math.round(rise(x)) + 28;
    const lay = (x) => drawWrapped(P.as('wrapped'), x - 27, feet(x - 27) - 8, x + 27, feet(x + 27) - 8, 0);
    lay(REST[1]);
    const laid = n === 6;
    const go = n === 5 && v < 0.3 ? 100 : 318;
    const bearer = (person, cloth, x, more) => ({ person, cloth, x, scale: 2, dir: 1, look: laid ? 'down' : 'ahead', ...more });
    const at = D.drawCast(f, s, A.mem, {
      rear: bearer('gideon', OCHRE, go - 66, { hand: laid ? [4, -15] : [7, -12] }),
      front: bearer('joshua', TEAL, laid ? 318 : go, { hand: laid ? [4, -15] : [-6, -12] }),
    }, { rear: 34, front: 100 }, { walk: () => ({ pace: 40, max: 6 }), wind: 0.6, feet });
    const set = s.track('laid', laid ? 1 : 0, 1.8);
    if (at.rear && at.front) {
      const ease = (a, b) => Math.round(a + (b - a) * set), x0 = Math.round(at.rear.x) + 14, x1 = Math.round(at.front.x) - 11;
      const a = ease(x0, REST[0] - 27), b = ease(x1, REST[0] + 27);
      drawWrapped(P.as('wrapped'), a, ease(at.rear.y - 25, feet(REST[0] - 27) + 8), b, ease(at.front.y - 25, feet(REST[0] + 27) + 8), 7 * (1 - set));
    }
    D.windGrass(P, t, [0, 480, 150, 267], [0xf4e89c, 0x94ac58], { count: 120, seed: 529, on: (x, y) => y > rise(x) + 34 });
  }

  // ==== beside the altar, by moonlight; and past the end of the linen wall, palms by a stream
  const ALTAR = [186, 216], CLEAN = 240, HEARTH = [506, 240];
  const stream = (x) => 201 + Math.sin(x / 34) * 4, wide = (x) => clamp((x - 446) / 9, 0, 10);

  function paintMoonlit(k) {
    const mount = k.layer(620, 200), wood = k.layer(760, 220), land = k.layer(760, 270), wall = k.layer(760, 270), clouds = k.layer(900, 70);
    const rough = D.ridge(531, 136, 40, 70, 0.6);
    D.paintRange(mount, {
      ridge: (x) => Math.max(10, rough(x) - 104 * Math.exp(-(((x - 330) / 96) ** 2)) - 30 * Math.exp(-(((x - 120) / 60) ** 2))),
      cols: [0xd0e8f4, 0x90b8d8, 0x587cb0, 0x3c5488], foot: 0x88b4b8, grain: 26, light: 1, snow: 44, seed: 532,
    });
    D.paintLand(wood, { top: 0, line: (x) => 160 + Math.sin(x / 52) * 7 + Math.sin(x / 19) * 2, cols: [0x88b890, 0x609878, 0x447864, 0x305c54], marks: [['grass', 8, [0xa8d0a0, 0x60987c, 0x305850]]], seed: 533 });
    D.paintLand(land, {
      top: 0, line: (x) => 182 + Math.sin(x / 60) * 2, cols: [0xb0d08c, 0x80b070, 0x5c905c, 0x407450, 0x2c5844], marks: TURF, seed: 534,
      over: (x, y, p) => {
        const wx = x - 40, far = Math.abs(y - stream(wx));
        if (wx > 446 && far < wide(wx)) return far > wide(wx) - 1.5 ? 0xd8dcb0 : vnoise(x / 14, y / 1.6, 535) > 0.5 ? 0x70b8d4 : 0x3c84b0;
        return wx < 440 ? D.trail(x, y, 232 + Math.sin(x / 37) * 3, 12 + p * 5, DUST, 536) : null;
      },
    });
    D.paintHangings(wall, 0, 474, 192, 34, 36);
    D.paintCloud(clouds, 'cumulus', 537, [0xe0f0f8, 0xa8c8e0, 0x7498c0, 0x4c6c9c], 0.3);
    return {
      mount, wood, land, wall, clouds, tent: D.paintTabernacle(k, 0.55), altar: D.paintAltar(k, 84),
      palm: D.paintPlant(k, 'date', 538, 1.7), palm2: D.paintPlant(k, 'date', 539, 1.35), papyrus: D.paintPlant(k, 'papyrus', 540, 0.7), cypress: D.paintPlant(k, 'cypress', 541, 1),
    };
  }

  function moonlit(f, s, A, t, v, n) {
    const C = A.moonlit, P = f.at(1), away = n === 14 || n === 15;
    const cam = Math.round(s.track('camN', away ? CLEAN : 0, 2.6));
    A.cam = cam;
    f.camera(cam);
    D.drawStars(f, t, A.stars, 0.9);
    D.moon(f, 408, Math.round(s.track('moonY', n <= 15 ? 58 : n <= 19 ? 50 : 44, 4)), 1, 13);
    D.drift(f, t, C.clouds, 0.1, 2, { y: 74, reveal: n === 20 ? 0.45 : 0.7 });
    f.layer(C.mount, 0.3, { x: -40, y: 4 });
    f.layer(C.wood, 1, { x: -40 });
    for (const [x, y] of [[300, 172], [318, 176], [452, 172]]) D.place(f, C.cypress, x, y);
    f.layer(C.land, 1, { x: -40 });
    f.layer(C.wall, 1, { x: -40 });
    D.place(f, C.tent, 30, 208);
    D.drawCloud(P, t, 18, 142, 62, 20, 0.5);
    f.light(30, 146, 110, 0.5, 1);
    D.place(f, C.palm2, 652, 196);
    D.place(f, C.palm, 604, 222);
    D.place(f, C.papyrus, 474, 200);
    for (let i = 0; i < 44; i++) {
      const x = 470 + D.mod(h2(i, 71) * 240 + t * 5, 240), y = stream(x) + (h2(i, 72) - 0.5) * wide(x) * 1.5;
      if (Math.sin(t * 2 + i * 1.7) > -0.2) P.rect(Math.round(x), Math.round(y), 3, 1, 0xe4f8f8);
    }

    const blaze = s.track('coals', n <= 13 ? 0.4 : n === 16 && v > 2 ? 0.12 : 0.28, 2);
    A.blaze = blaze;
    A.smoke = D.drawAltar(f, t, C.altar, ALTAR[0], ALTAR[1], blaze);
    f.light(ALTAR[0] + 80, 196, 130, 0.65, 1);
    f.light(ALTAR[0] - 60, 200, 80, 0.45, 1);
    // the goat's burnt bones, and the bowl that was never brought in
    if (n >= 16) {
      const seen = s.p('10:16', 2), Q = f.at(1, { reveal: seen });
      D.drawVessel(Q, 116, 238, 10, 0);
      for (let i = 0; i < 9; i++) Q.rect(160 + i * 6, 158 - Math.round(h2(i, 73) * 4), 5, 2, i % 2 ? 0x34283c : 0xb8a8a4);
    }

    const beat = (k) => Math.round(Math.sin(t * k) * 2);
    const eat = (i) => (Math.sin(t * 1.1 + i * 2) > 0 ? [5, -13] : [7, -8]);
    const lane = { walk: () => ({ pace: 44, max: 4 }), wind: 0.4 };
    const seated = n === 13;
    const moses = {
      12: { x: 112, hand: v > 0.8 ? [8, -18 + beat(1.5)] : null },
      13: { x: 88, look: 'up', hand: v > 1 ? [8, -22] : null },
      16: { x: v < 0.4 ? 60 : v < 3.6 ? 128 : 262, look: v < 3.6 ? 'down' : 'ahead', hand: v > 1.8 && v < 3.6 ? [9, -20] : null },
      17: { x: 276, hand: [9, -20 + beat(3)] },
      18: { x: 262, dir: v > 1 ? -1 : 1, hand: v > 1 ? [9, -19 + beat(1.2)] : null },
      19: { x: 246, look: v > 4 ? 'down' : 'ahead' },
      20: { x: v > 1 ? 278 : 246, look: 'down', hand: v > 3 ? [8, -16] : null },
    }[n];
    const aaron = {
      12: { x: 262, dir: -1 },
      13: { x: 262, dir: 1, pose: 'sit', hand: eat(0), held: morsel },
      16: { x: 424, dir: -1, look: 'down' },
      17: { x: 424, dir: -1 },
      18: { x: 424, dir: -1, look: 'down', hand: v > 2 ? [3, -14] : null },
      19: { x: v < 0.5 ? 424 : 312, dir: -1, hand: v > 3 ? [8, -14 + beat(1.3)] : [3, -14] },
      20: { x: 312, dir: -1, look: v > 3 ? 'down' : 'ahead' },
    }[n];
    const son = (i) => ({
      12: { x: i ? 366 : v < 0.8 ? 340 : 310, dir: -1, held: i ? null : loaves, hand: i ? null : [8, -14] },
      13: { x: i ? 372 : 330, dir: -1, pose: 'sit', hand: eat(i + 1), held: morsel },
      16: { x: i ? 372 : 334, dir: -1, look: v > 3.6 ? 'down' : 'ahead' },
      17: { x: i ? 384 : 348, dir: -1, look: 'down', hand: v > 1 ? [4, -15] : null },
      18: { x: i ? 384 : 348, dir: -1, look: i ? 'down' : 'ahead' },
      19: { x: i ? 402 : 366, dir: -1, look: 'ahead' },
      20: { x: i ? 402 : 366, dir: -1, look: 'ahead', hand: v > 3 ? [4, -15] : null },
    }[n]);
    const at = (entry, y) => (entry ? { scale: 2, y, dir: 1, ...entry } : null);
    const e = at(son(0), 240), i2 = at(son(1), 240), a = at(aaron, 246), m = at(moses, 248);
    D.drawCast(f, s, A.mem, { meleazar: e && priest('eleazar', 'eleazar', e), mithamar: i2 && priest('japheth', 'ithamar', i2) }, { meleazar: 340, mithamar: 366 }, lane);
    if (seated) {
      loaves(P, 290, 250, 1);
      f.light(300, 230, 80, 0.4, 1);
    }
    D.drawCast(f, s, A.mem, {
      maaron: a && D.highPriest({ person: 'aaron', name: 'aaron', ...a }),
      mmoses: m && { person: 'moses', hold: 'staff', ...m },
    }, { maaron: n >= 16 ? 424 : 262, mmoses: n >= 16 ? 60 : 112 }, lane);

    // Aaron's household, in a clean place
    if (cam > 20) {
      D.fire(P.as('fire'), t, HEARTH[0], HEARTH[1], 9, 18, 1);
      for (let i = -9; i <= 9; i += 3) P.rect(HEARTH[0] + i, HEARTH[1] - 1, 3, 3, i % 2 ? 0x8c7c84 : 0x5c5064);
      f.light(HEARTH[0], HEARTH[1] - 12, 150, 1, 1);
      const waving = n === 15;
      const sit = (person, x, y, dir, i, cloth) => ({ person, x, y, scale: 2, dir, pose: 'sit', cloth, look: waving && v > 1.5 ? 'up' : 'ahead', hand: waving ? null : eat(i), held: waving ? null : morsel });
      D.drawCast(f, s, A.mem, away ? {
        daughterA: sit('miriam', 446, 244, 1, 3, [0xf08c70, 0xc05c58, 0x7c3848]),
        daughterB: sit('ruth', 562, 242, -1, 4, [0xf0c468, 0xc49040, 0x805834]),
        daughterC: sit('rachel', 602, 248, -1, 5, [0x78b4d8, 0x4c80b0, 0x305480]),
        haaron: D.highPriest({
          person: 'aaron', name: 'aaron', x: 476, y: 234, scale: 2, dir: 1, look: waving ? 'up' : 'ahead', held: waving && v < 0.6 ? null : waving ? shoulder : meat,
          hand: waving ? [8 + Math.round(Math.sin(v * 2) * 3), -23] : [8, -14],
        }),
        giver: waving ? { person: 'boaz', cloth: [0xb4d070, 0x809c48, 0x506838], x: v < 0.4 ? 664 : 636, y: 238, scale: 2, dir: -1, held: meat, hand: [8, -15] } : null,
      } : {}, { daughterA: 446, daughterB: 562, daughterC: 602, haaron: 476, giver: 664 }, lane);
    }
    D.windGrass(P, t, [cam - 5, cam + 485, 214, 267], [0xc8e8b0, 0x68a078], { count: 110, seed: 542, on: (x, y) => x > 446 || y > 252 });
  }

  D.scene({
    id: 'strange-fire',
    textArea: 'top',
    verses: {
      '10:1': 'Between the drawn curtains of the gate, Nadab and Abihu walk up to the tent with fire of their own in their censers.',
      '10:2': 'Fire leaps out from before the LORD, and the two brothers fall.',
      '10:3': 'Moses comes to Aaron and tells him what the LORD had said. Aaron bows his head and says nothing.',
      '10:4': 'Moses calls their cousins, Mishael and Elzaphan, who come near and kneel beside the dead.',
      '10:5': 'In the afterglow they carry them out of the camp, up the long hillside, in their own coats.',
      '10:6': 'The people follow and weep for them on the hill, as Aaron and his sons may not.',
      '10:7': 'Night. Moses lifts his hand, and Aaron and his two sons stay by the door of the tent.',
      '10:8': 'The cloud brightens over the tent. The LORD speaks to Aaron, and he kneels.',
      '10:9': 'No wine when they go in: his sons carry the jar and the cup away from the door.',
      '10:10': 'Light spreads over the ground with a clear edge, and Aaron points to where it meets the dark.',
      '10:11': 'The people sit down in the light, and Aaron teaches them.',
      '10:12': 'By the altar, under the moon, Moses speaks, and Eleazar brings the bread that is left.',
      '10:13': 'Aaron and his sons sit down in the holy place and eat it.',
      '10:14': 'Past the end of the linen wall, by a stream under the palms, Aaron’s daughters share the meat.',
      '10:15': 'A man brings the fat in a dish, and Aaron lifts the shoulder and waves it before the LORD.',
      '10:16': 'Moses looks for the goat of the sin offering and finds it burnt. He turns on Eleazar and Ithamar.',
      '10:17': 'Why did you not eat it? The brothers step back with their heads down.',
      '10:18': 'Moses points back to the tent, where its blood was never brought.',
      '10:19': 'Aaron comes between them and answers: such things have befallen me today.',
      '10:20': 'Moses hears him, and is content. He comes and stands close to him in the clear moonlight.',
    },
    setup(k) {
      return { mem: {}, stars: D.makeStars(130, 520, 130), gate: paintGate(k), hill: paintHill(k), moonlit: paintMoonlit(k) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), 150, 2.5);
      f.haze = 0.08;
      f.wash = 0.4;
      ({ gate, hill: hillside, moonlit })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = num(s.cur), where = placeOf(n);
      if (where === 'hill') return;
      const [x, y] = A.smoke, high = where === 'moonlit';
      D.rise(f, t, Math.round(x - (high ? A.cam : 0)), y, high ? 6 : 3, 0.25 + A.blaze * 0.5, 34, n <= 4 ? 0xf0b0a0 : 0xa8bcd4);
      if (!high && A.censers) for (const [i, [bx, by]] of BROTHERS.entries()) if (n === 2 || s.vt > 3) D.rise(f, t, bx + (i ? -10 : 10), by - 20, 1.6, 0.5, i ? -14 : 14, 0xe8c0c0);
    },
  });
})(globalThis.Diorama);
