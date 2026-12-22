// Things more than one scene needs, modelled with solid.js. Look at one alone with tools/object.js before using it.
(function (D) {
  'use strict';
  const { clamp, vnoise, ramp } = D, { form, ball, limb, box, blend, tube, cut, mirror, turned } = D.solid;
  const WOOD = ramp(0xf0c088, 0xa06c44, 0x38222a), PALE = ramp(0xfff8e4, 0xccb898, 0x5c4c54), CARVED = ramp(0xfff0d0, 0xc8a880, 0x584450);
  // a tube that bends smoothly through its points
  const sweep = (pts, rad, k = 2) => { const P = [], R = []; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < 4; j++) { const u = j / 4, g = (a, b, c, d) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3), q = (n) => pts[clamp(n, 0, pts.length - 1)]; P.push([0, 1, 2].map((m) => g(q(i - 1)[m], q(i)[m], q(i + 1)[m], q(i + 2)[m]))); R.push(rad[i] + (rad[i + 1] - rad[i]) * u); } return tube([...P, pts[pts.length - 1]], [...R, rad[rad.length - 1]], k); };
  const len3 = (a, b, c) => Math.hypot(a, b, c);
  const every = (v, n) => ((v % n) + n) % n;

  // ---------------------------------------------------------------- a merchant ship, 320 long: bow to the right
  // The deck is at y 48; people stand on it between `back` and `front`. cutaway: the near side taken off, to see the hold.
  const table = (n, f) => { const v = Float64Array.from({ length: n + 2 }, (_, i) => f(i)); return (x) => { const q = Math.min(n, Math.abs(x)), i = Math.floor(q); return v[i] + (v[i + 1] - v[i]) * (q - i); }; };
  const HALF = 156, sheer = table(200, (x) => 58 + 34 * (x / HALF) ** 2.6), keel = table(200, (x) => 2 + 62 * (x / HALF) ** 3.4), swell = table(220, (i) => (i / 200) ** 0.42);
  const beam = table(200, (x) => 40 * Math.max(0, 1 - (x / HALF) ** 2.8) ** 0.7);
  const side = (x, y) => beam(x) * swell(200 * clamp((y - keel(x)) / (sheer(x) - keel(x)), 0, 1.1));
  D.SHIP = { deck: 48, hold: 14 };
  D.sculptShip = function (k, o) {
    const hull = form((x, y, z) => Math.max((Math.abs(z) - side(x, y)) * 0.6, (y - sheer(x)) * 0.8, (keel(x) - y) * 0.6, Math.abs(x) - HALF), [0, 48, 0], 168);
    const inside = form((x, y, z) => Math.max((Math.abs(z) - side(x, y) + 4) * 0.6, D.SHIP.deck - y), [0, 60, 0], 200);
    const below = form((x, y, z) => Math.max((Math.abs(z) - side(x, y) + 4) * 0.6, D.SHIP.hold - y, y - D.SHIP.deck + 4, Math.abs(x) - 112), [0, 30, 0], 130);
    const nearSide = form((x, y, z) => 6 - z + 0 * y, [0, 0, 0], 400);
    const shell = o.cutaway ? cut(hull, inside, below, nearSide) : cut(hull, inside);
    const planks = (x, y, z, nx, ny, nz) => {
      if (ny > 0.8) return every(z, 7) < 1 ? 1.6 : every(x + Math.floor(z / 7) * 31, 58) < 1 ? 1.4 : 0; // decks
      if (o.cutaway && nz > 0.95 && z > 4) return -0.8; // the cut edge
      const q = ((sheer(x) - y) / (sheer(x) - keel(x))) * 9, row = Math.floor(q);
      return q - row < 0.16 ? 1.8 : row === 2 ? -1.1 : every(x + row * 47, 80) < 1 ? 1.4 : (D.h2(row, Math.floor((x + row * 47) / 80)) - 0.5) * 0.9;
    };
    const rail = (s) => form((x, y, z) => Math.max((Math.hypot(y - sheer(x) - 1, z - s * beam(x)) - 2.4) * 0.6, Math.abs(x) - HALF + 2), [0, 74, 0], 166);
    const prow = sweep([[138, 62, 0], [153, 84, 0], [161, 108, 0], [160, 128, 0]], [7, 6, 5, 3.4]), stern = sweep([[-138, 62, 0], [-157, 88, 0], [-166, 116, 0], [-156, 138, 0], [-138, 140, 0], [-132, 128, 0]], [7, 6.4, 5.6, 4.8, 4, 2.6]);
    const yard = 176, sail = form((x, y, z) => { const a = Math.abs(x), puff = Math.abs(Math.sin((x + 4) * Math.PI / 16)) ** 0.6; return Math.max((Math.hypot(y - yard + 7 + puff * 1.6, z - 5) - (4.4 + 3 * puff) * (1 - a / 240)) * 0.7, a - 89); }, [0, yard - 7, 5], 92);
    const rope = (a, b) => ({ form: limb(a, b, 0.75), ramp: ramp(0xe0c898, 0xa08868, 0x5c4840) });
    const parts = [
      { form: shell, ramp: WOOD, mark: planks }, { form: rail(-1), ramp: WOOD }, { form: prow, ramp: WOOD }, { form: stern, ramp: WOOD },
      { form: limb([0, 46, 0], [0, 190, 0], 5, 3.4), ramp: WOOD }, { form: limb([-94, yard, 3], [94, yard, 3], 2.6), ramp: WOOD },
      { form: sail, ramp: PALE, mark: (x) => (every(x + 4, 16) < 2 ? ramp(0xb08c64, 0x7c5c48, 0x443038) : 0) },
      rope([0, 188, 0], [138, 84, 0]), rope([0, 188, 0], [-138, 84, 0]), rope([-90, yard, 3], [-104, 70, -20]), rope([90, yard, 3], [104, 70, -20]),
    ];
    if (!o.cutaway) parts.push({ form: rail(1), ramp: WOOD }, { form: blend(2, limb([-124, 88, 34], [-150, 4, 40], 2.2), box([-152, 2, 40], [6, 15, 1.6], 1)), ramp: WOOD });
    else for (const x of [-84, -68, -52, 58, 74, 90]) parts.push({ form: jar(x, D.SHIP.hold, -12, 0.9), ramp: ramp(0xf0b080, 0xb06c48, 0x4c2830) });
    return D.sculpt(k, { w: 400, h: 226, at: [200, 214], parts, pitch: 0.2, split: o.cutaway ? undefined : 12, ...o.view });
  };

  // ---------------------------------------------------------------- a clay jar with two handles, about 26 high
  const jar = D.jarForm = (x, y, z, s = 1) => blend(1.5, turned([x, y, z], [[0, 3], [3, 5], [11, 8.4], [17, 7.4], [21, 3.4], [25, 3.2], [27, 4.4]].map((q) => q.map((v) => v * s))),
    ...[-1, 1].map((d) => tube([[x + d * 3 * s, y + 24 * s, z], [x + d * 8 * s, y + 23 * s, z], [x + d * 7.4 * s, y + 16 * s, z]], [1.1 * s, 1.1 * s, 1.1 * s])));

  // ---------------------------------------------------------------- the great whale, 330 long, facing left; gape 0 shut to 1 open
  D.sculptWhale = function (k, o) {
    const g = o.gape || 0, SKIN = ramp(0xa4ccd4, 0x3c6c88, 0x10243c), BELLY = ramp(0xf0f4e4, 0xa8c0bc, 0x34505f), FOLD = ramp(0xb8ccc4, 0x74949a, 0x24404f), MOUTH = ramp(0xe08c88, 0x843848, 0x1c0a18);
    const HX = -46, HY = -8, UP = -0.22 * g, DOWN = 0.6 * g; // the jaws swing about a hinge below the eye
    const swing = (x, y, a) => { const dx = x - HX, dy = y - HY, c = Math.cos(a), q = Math.sin(a); return [HX + dx * c - dy * q, HY + dx * q + dy * c]; };
    const swung = (f, a) => form((x, y, z) => { const [p, q] = swing(x, y, -a); return f.d(p, q, z); }, [...swing(f.c[0], f.c[1], a), f.c[2]], f.r);
    const above = (y0) => form((x, y) => y0 - y, [0, 0, 0], 400), beneath = (y0) => form((x, y) => y - y0, [0, 0, 0], 400);
    const skull = blend(14, ball([-86, 2, 0], [64, 32, 36]), ball([-40, 3, 0], [56, 41, 42])), jaws = blend(14, ball([-88, -8, 0], [66, 32, 39]), ball([-40, -4, 0], [54, 41, 43]));
    const body = blend(24, ball([0, 4, 0], [66, 43, 42]), ball([58, 10, 0], [66, 32, 31]), limb([86, 13, 0], [160, 26, 0], 22, 7));
    const gullet = cut(ball([-74, HY + 2, 0], [52, 20 * g + 1, 33]), beneath(-20));
    const upper = swung(g ? cut(skull, beneath(HY), ball([-88, HY, 0], [58, 13, 31])) : cut(skull, beneath(HY)), UP), lower = swung(g ? cut(jaws, above(HY), ball([-88, HY, 0], [61, 24, 34])) : cut(jaws, above(HY - 1.2)), DOWN);
    const fold = (y, z) => every(Math.atan2(z, 12 - y) * 11, 1) < 0.26;
    const mottled = (x, y) => (vnoise(x / 9 + 40, y / 5 + 40, 71) > 0.76 ? -0.6 : vnoise(x / 22 + 40, y / 11 + 40, 72) > 0.6 ? 0.5 : 0);
    const thin = (t, f) => form((x, y, z) => t.d(x, y, t.c[2] + (z - t.c[2]) / f) * f, t.c, t.r);
    const parts = [
      { form: blend(12, g ? cut(body, gullet) : body, upper), ramp: SKIN, mark(x, y, z, nx, ny) { const [p, q] = swing(x, y, -UP); if (g && x < -20 && Math.abs(z) < 34 && (x > -72 && nx < -0.1 && y > HY - 9 * g && q < HY + 14 || ny < -0.35 && q < HY + 14)) return MOUTH; if (x < -46) return q < HY + 2.5 ? 1.6 : mottled(p, q); const edge = -10 + Math.max(0, x - 40) * 0.2; return y < edge && x < 96 ? (fold(y, z) ? FOLD : BELLY) : mottled(x, y); } },
      { form: lower, ramp: BELLY, mark(x, y, z, nx, ny) { const [, q] = swing(x, y, -DOWN); return g && ny > 0.15 && q < HY - 2 && Math.abs(z) < 35 && q > HY - 26 ? MOUTH : q > HY - 5 ? SKIN : fold(q, z) ? FOLD : 0; } },
      { form: thin(tube([[-8, -20, 40], [14, -44, 54], [38, -62, 60], [56, -68, 60]], [14, 13, 9, 3], 5), 0.4), ramp: SKIN },
      { form: thin(blend(8, tube([[58, 36, 0], [74, 47, 0], [90, 56, 0]], [11, 7, 1.5], 5), ball([78, 40, 0], [12, 6, 6])), 0.6), ramp: SKIN },
      { form: blend(9, limb([146, 24, 0], [168, 30, 0], 8, 5), ...[-1, 1].map((d) => form((x, y, z) => { const a = Math.abs(z), sweepBack = 166 + a * 0.62, wide = 15 * Math.sqrt(Math.max(0, 1 - (a / 56) ** 2)) + 0.5; return z * d < -6 ? 6 + Math.abs(y - 32) * 0.5 : Math.max(Math.abs(x - sweepBack) - wide, Math.abs(y - 30 - a * 0.3) - 3, a - 56) * 0.6; }, [184, 38, d * 28], 64))), ramp: SKIN },
      { form: mirror(ball([-50, 9, 41], [4, 3.6, 4])), ramp: [0x0c1420] }, { form: mirror(ball([-52, 11, 44.6], [1.3, 1.3, 1.2])), ramp: [0xf4fcfc] },
    ];
    if (g) parts.push({ form: mirror(ball([-36, -20, 32], [17, 15, 11])), ramp: BELLY, mark: (x, y, z) => (fold(y, z) ? FOLD : 0) }); // the cheek, over the hinge
    if (g) for (const d of [-1, 1]) for (let i = 0; i < 34; i++) { const x = -139 + i * 2.5, z = d * 34 * Math.sqrt(Math.max(0, 1 - ((x + 88) / 62) ** 2)), [a, b] = swing(x, HY + 2, UP), [c, e] = swing(x + 1, HY - 7, UP); parts.push({ form: limb([a, b, z], [c, e, z * 0.97], 1, 0.8), thin: true, ramp: ramp(0xe8dcb8, 0xa8987c, 0x4c4044) }); } // baleen
    return D.sculpt(k, { w: 400, h: 200, at: [180, 96], parts, yaw: 0.42, pitch: 0.06, ...o.view });
  };

  // ---------------------------------------------------------------- a temple tower of mud brick, 200 wide, 130 high, after the one at Ur
  // One massive lower stage, two smaller above it and a blue-glazed shrine; three stairs climb to a gate on the first.
  D.sculptZiggurat = function (k, o = {}) {
    const BRICK = o.ramp || ramp(0xf8d8a0, 0xc09468, 0x5c4048), BLUE = ramp(0x84b8cc, 0x3c6c90, 0x1c2c48), DARK = ramp(0x5c4048, 0x442c38, 0x2c1c28);
    // a stage: walls that lean in, ribbed with buttresses, and a parapet along the top
    const stage = (y0, tall, a, b) => form((x, y, z) => {
      const up = y - y0, lean = up * 0.16, rib = (v) => (every(v + 5, 12) < 6 && up < tall - 5 ? 1.5 : 0);
      const top = tall + 2.5;
      const wall = Math.max(Math.abs(x) - a + lean - rib(z), Math.abs(z) - b + lean - rib(x)), rim = Math.min(a - lean - Math.abs(x), b - lean - Math.abs(z));
      return Math.max(wall, -up, up - (rim > 3 ? tall : top)) * 0.55;
    }, [0, y0 + tall / 2, 0], len3(a + 2, tall / 2 + 4, b + 2));
    const courses = (x, y, z, nx, ny) => (ny > 0.7 ? -0.5 : every(y, 9) < 1 ? 0.8 : (vnoise((x + z) / 7, y / 4, 91) - 0.5) * 1.1);
    const steps = (x, y, z, nx, ny) => (every(y, 3) < 1.1 ? 1.5 : -0.7);
    const TALL = 44, FRONT = 66, A = 92;
    const flight = (half, over) => form((x, y, z) => Math.max(Math.abs(x) - half, FRONT - 14 - z, z - FRONT - 64, -y, (y - over * clamp((FRONT + 64 - z) / 8, 0, 1) - TALL * clamp(1 - (z - FRONT - 6) / 58, 0, 1)) * 0.75), [0, 22, FRONT + 26], 62);
    const across = (d, near, over) => form((x, y, z) => Math.max(z - FRONT - near, FRONT - 14 - z, -y, 6 - x * d, x * d - 82, (y - over * clamp((82 - x * d) / 8, 0, 1) - TALL * clamp(1 - (x * d - 10) / 72, 0, 1)) * 0.75), [d * 44, 22, FRONT], 62);
    const parts = [
      { form: stage(0, TALL, A, FRONT), ramp: BRICK, mark: courses }, { form: stage(TALL, 24, 58, 42), ramp: BRICK, mark: courses }, { form: stage(TALL + 24, 17, 36, 27), ramp: BRICK, mark: courses },
      { form: stage(TALL + 41, 17, 18, 15), ramp: BLUE, mark: (x, y, z, nx, ny, nz) => (nz > 0.7 && Math.abs(x) < 4 && y < TALL + 53 ? DARK : 0) },
      { form: flight(10, 4), ramp: BRICK, mark: courses }, { form: flight(7, 5), ramp: BRICK, mark: steps },
      ...[-1, 1].flatMap((d) => [{ form: across(d, 9, 4), ramp: BRICK, mark: courses }, { form: across(d, 6, 5), ramp: BRICK, mark: steps }]),
      { form: cut(box([0, TALL + 8, FRONT - 6], [15, 11, 9], 0.8), box([0, TALL + 4, FRONT - 6], [5, 9, 20], 1)), ramp: BRICK, mark: courses }, { form: box([0, TALL + 4, FRONT - 10], [6, 9, 2], 0.5), ramp: DARK },
    ];
    for (const y of [TALL, TALL + 24]) parts.push({ form: form((x, h, z) => Math.max(Math.abs(x) - 6, y - h, (h - y - (y === TALL ? 24 : 17) * clamp(1 - (z - (y === TALL ? 40 : 25)) / 15, 0, 1)) * 0.75), [0, y + 11, y === TALL ? 44 : 28], 24), ramp: BRICK, mark: steps });
    return D.sculpt(k, { w: 270, h: 190, at: [135, 146], parts, yaw: 0.5, pitch: 0.26, light: [-0.95, 0.62, 0.12], ...o.view });
  };

  // ---------------------------------------------------------------- a king's throne on three steps, 120 high, facing left; robe: thrown over the seat
  D.sculptThrone = function (k, o = {}) {
    const GOLD = ramp(0xfff4b0, 0xd89c40, 0x5c3028), CLOTH = ramp(0xd86070, 0x8c2c44, 0x38142c), STEP = ramp(0xf4e0c0, 0xb89884, 0x54424c), ROBE = ramp(0xb884d8, 0x68389c, 0x28123c);
    const parts = [0, 1, 2].map((i) => ({ form: box([-i * -4, 4 + i * 8, 0], [82 - i * 16, 4, 52 - i * 11], 0.8), ramp: STEP, mark: (x, y, z, nx, ny) => (ny < 0.5 && every(y, 8) > 6 ? -1 : 0) }));
    const post = (x, z, h) => ({ form: turned([x, 24, z], [[0, 4], [5, 5], [8, 3], [18, 4], [22, 3], [h, 3]]), ramp: GOLD });
    parts.push(post(-10, 20, 34), post(-10, -20, 34), post(38, 20, 84), post(38, -20, 84), { form: box([14, 46, 0], [27, 3.5, 23], 1), ramp: GOLD }, { form: ball([12, 50, 0], [23, 5, 19]), ramp: CLOTH },
      { form: box([39, 80, 0], [3, 30, 19], 1), ramp: GOLD }, { form: box([35.5, 79, 0], [1.6, 25, 15], 1), ramp: CLOTH }, { form: cut(ball([39, 110, 0], [3.4, 13, 21]), box([39, 98, 0], [9, 10, 30])), ramp: GOLD },
      ...[-1, 1].flatMap((d) => [{ form: limb([-12, 62, d * 20], [38, 62, d * 20], 2.8), ramp: GOLD }, { form: ball([-13, 62, d * 20], [5, 5, 4.4]), ramp: GOLD }, { form: ball([38, 112, d * 21], [4, 4, 4]), ramp: GOLD }]));
    if (o.robe) parts.push({ form: blend(7, ball([6, 53, 4], [20, 5, 17]), limb([-12, 52, 12], [-20, 30, 20], 6, 7), limb([2, 52, 22], [-4, 28, 27], 6, 8), limb([-14, 50, 0], [-26, 26, 6], 5, 7)), ramp: ROBE, mark: (x, y, z) => (y < 32 && every(y, 7) < 3 ? GOLD : Math.sin(x * 0.7 + z * 0.5 + y * 0.08) > 0.6 ? 1.2 : 0) });
    return D.sculpt(k, { w: 190, h: 150, at: [95, 128], parts, yaw: 0.85, pitch: 0.2, ...o.view });
  };

  // ---------------------------------------------------------------- a rough shelter of poles and cut branches, 190 wide, 130 high; people sit between back and front
  D.sculptBooth = function (k, o = {}) {
    const { h2 } = D, BARK = ramp(0xc89c70, 0x7c5844, 0x34222a), DRY = [ramp(0xe0c888, 0x9c8050, 0x483830), ramp(0xc8b474, 0x84744c, 0x3c3430), ramp(0xd0a870, 0x8c6848, 0x40302c)], parts = [];
    for (const [x, z, h] of [[-78, -26, 112], [70, -26, 104], [-72, 26, 106], [78, 26, 100]]) parts.push({ form: tube([[x, 0, z], [x + 3, h * 0.5, z], [x - 1, h, z]], [4, 3.2, 2.6]), ramp: BARK });
    for (const z of [-26, 26]) parts.push({ form: limb([-90, 108, z], [90, 100, z], 2.6), ramp: BARK });
    for (let i = 0; i < 64; i++) { const x = -88 + (i / 64) * 176, y = 110 - x * 0.045 + h2(i, 81) * 7, a = (h2(i, 82) - 0.5) * 14, droop = h2(i, 83) * 9; parts.push({ form: tube([[x, y - 2, -40], [x + a * 0.4, y + 3, 0], [x + a, y - 3 - droop, 40 + h2(i, 84) * 8]], [2, 2.8, 1.2]), ramp: DRY[i % 3] }); }
    return D.sculpt(k, { w: 230, h: 150, at: [115, 138], parts, yaw: 0.1, pitch: 0.12, split: 12, ...o.view });
  };

  // ---------------------------------------------------------------- a winged bull with a man's head, carved in stone, 150 high, facing left
  D.sculptBull = function (k, o = {}) {
    const STONE = o.ramp || CARVED, leg = (x, z, f) => blend(3, limb([x, 48, z], [x + 1, 26, z], 9, 6), limb([x + 1, 26, z], [x - f, 7, z], 6, 5), box([x - f - 1, 4, z], [7, 4, 6], 2));
    const body = blend(10, ball([2, 62, 0], [46, 20, 19]), ball([-34, 66, 0], [20, 25, 20]), ball([42, 62, 0], [19, 21, 18]), limb([-38, 80, 0], [-47, 108, 0], 19, 15));
    const wing = form((x, y, z) => { const u = clamp((x + 34) / 96, 0, 1.1), mid = 82 + u ** 1.6 * 50, tall = 22 * (1 - u * 0.4); return Math.max(Math.abs(y - mid) - tall, Math.abs(z) - 24, 16 - Math.abs(z), -34 - x, x - 60 - (y - mid) * 0.7) * 0.6; }, [14, 106, 0], 84);
    const big = (f) => form((x, y, z) => f.d((x + 48) / 1.28 - 48, (y - 98) / 1.28 + 98, z / 1.28) * 1.28, [(f.c[0] + 48) * 1.28 - 48, (f.c[1] - 98) * 1.28 + 98, f.c[2] * 1.28], f.r * 1.28);
    const face = big(blend(4, ball([-52, 114, 0], [13, 16, 13]), limb([-64, 118, 0], [-66, 111, 0], 2, 3.4), limb([-61, 121, -7], [-61, 121, 7], 2.6), ball([-61, 105, 0], [5, 2.4, 5])));
    const beard = big(blend(4, limb([-58, 101, 0], [-59, 80, 0], 9, 8), limb([-43, 110, 0], [-38, 90, 0], 11, 9)));
    const curls = (x, y, z) => (Math.sin(y * 1.25) * Math.sin((x + z) * 0.95) > 0.25 ? 1.5 : 0);
    const parts = [
      { form: blend(4, body, leg(-38, 11, 2), leg(-24, -11, -6), leg(40, 11, -2), leg(30, -11, 5)), ramp: STONE },
      { form: wing, ramp: STONE, mark: (x, y) => { const u = clamp((x + 34) / 96, 0, 1.1), tall = 22 * (1 - u * 0.4), q = ((y - 82 - u ** 1.6 * 50 + tall) / tall) * 3; return every(q, 1) < 0.16 ? 2.2 : x < -4 ? (Math.sin(x * 0.9 + Math.floor(q) * 2) * Math.sin(q * 6.28) > 0.3 ? 1 : 0) : every(x * 0.5 + q * 3, 5) < 0.5 ? 0.9 : 0; } },
      { form: face, ramp: STONE }, { form: beard, ramp: STONE, mark: curls },
      { form: big(mirror(ball([-63, 116.5, 6], [2.2, 1.7, 2.6]))), ramp: ramp(0x5c4850, 0x382830, 0x281c24) },
      { form: turned([-54, 133, 0], [[0, 18], [4, 17.5], [19, 18.6], [20, 19.4], [23, 19.4]]), ramp: STONE, mark: (x, y, z) => (y > 152 ? -0.6 : every(Math.atan2(z, x + 54) * 4.8, 1) < 0.2 ? 1.8 : y < 138 ? 0.8 : 0) },
      { form: mirror(sweep([[-52, 136, 18], [-66, 136, 15], [-73, 141, 6], [-73, 148, 3]], [2.6, 2.6, 2, 1])), ramp: STONE },
      { form: tube([[60, 66, 0], [67, 56, 0], [66, 28, 0], [64, 18, 0]], [4, 3.4, 3, 5]), ramp: STONE },
      { form: box([2, -4, 0], [72, 5, 27], 1), ramp: STONE },
    ];
    return D.sculpt(k, { w: 200, h: 190, at: [96, 172], parts, yaw: 0.5, pitch: 0.16, ...o.view });
  };
})(globalThis.Diorama);
