// Exodus 17. At Rephidim there is no water, and the people are ready to stone Moses. He goes on ahead with the
// elders and strikes the rock in Horeb, where the LORD stands before him, and water comes out. Amalek attacks;
// Joshua fights in the valley while Moses, on the hill, holds up his hand; when it sinks Amalek prevails, so
// Aaron and Hur seat him on a stone and hold his hands up until sunset. He builds an altar: the LORD my banner.
// Its own: one raised arm. We stand behind three men on a black hilltop, big against the light, and past their
// feet the battle is small in a gold valley of dust. Before it, a cleft between two walls of purple granite, so
// narrow that the water comes down it straight at us.
(function (D) {
  'use strict';
  const { h2, vnoise, clamp, mixc, lerp, bayer } = D;
  const placeOf = (n) => (n <= 4 ? 'camp' : n <= 7 ? 'cleft' : n <= 9 ? 'camp' : 'hill');
  const SKIES = {
    heat: { cols: [0xa89c88, 0xc8b896, 0xe4cc9c, 0xf0d8a4, 0xf4deb0], amb: [1.08, 0.98, 0.84] },
    shade: { cols: [0x5c88b8, 0x84a8c8, 0xb4c8d0, 0xdcd8cc, 0xecdcc4], amb: [0.86, 0.84, 0.94] },
    alarm: { cols: [0x5c4a5c, 0x8c6468, 0xc08470, 0xe0a47c, 0xecbc90], amb: [0.92, 0.78, 0.74] },
    morning: { cols: [0x6c90b8, 0xa0b0bc, 0xdcccac, 0xf4dca8, 0xfae6b8], amb: [1.0, 0.94, 0.86] },
    noon: { cols: [0x7c98b0, 0xb0b4a8, 0xe0cc98, 0xf0d898, 0xf6e2a8], amb: [1.04, 0.96, 0.84] },
    dim: { cols: [0x564e5c, 0x807068, 0xa88c70, 0xc0a078, 0xccb088], amb: [0.76, 0.7, 0.7] },
    sunset: { cols: [0x4c3c68, 0x8c5470, 0xdc7c5c, 0xf8a850, 0xffd070], amb: [0.92, 0.74, 0.64] },
    dusk: { cols: [0x1e2448, 0x3a3862, 0x74587c, 0xb07c80, 0xd8a484], amb: [0.7, 0.62, 0.72] },
  };
  const skyOf = (n, v) => (n <= 4 ? 'heat' : n <= 7 ? 'shade' : n <= 9 ? 'alarm' : n === 10 ? 'morning' : n === 11 ? (v < 4.5 ? 'noon' : 'dim') : n === 12 ? 'sunset' : n === 13 ? 'sunset' : 'dusk');

  // ================================================================ the camp under the granite (17:1-4, 8-9)
  function paintCamp(k) {
    const L = k.layer(560, 270);
    // a wall of dark red granite domes standing over the camp, up out of the frame at the left
    D.paintRange(L, { ridge: (x) => 10 + x * 0.2 + Math.abs(Math.sin(x / 47)) * -26 + vnoise(x / 16, 0, 3101) * 14, cols: [0xd89478, 0xb4705e, 0x8a5250, 0x623c44], foot: 0xc89478, grain: 34, light: 1, seed: 3102 });
    D.paintLand(L, { top: 0, line: (x) => 148 + Math.sin(x / 60) * 4, seed: 3103, cols: [0xe0b48c, 0xd4a47c, 0xc4926c, 0xb2805e, 0x9c6e52], marks: [['crack', 7, [0xe8c8a0, 0x9c6c50, 0x6c483c]], ['stone', 3, [0xe4bc9c, 0x946654, 0x5e4040]]] });
    return L;
  }
  function camp(f, s, A, t, v, n) {
    f.camera(s.track('ccam', n >= 8 ? 30 : 0, 3));
    D.shine(f, 430, 22, { r: 14, halo: 110, veil: 0.3 });
    f.layer(A.camp, 1, { x: -30 });
    for (const [i, [x, y]] of [[60, 156], [140, 152], [220, 158], [420, 154], [480, 162], [330, 152]].entries()) D.place(f, A.tents[i % 3], x, y);
    const war = n >= 8, P = f.at(1);
    // stones ready to hand (17:4)
    for (const [x, y] of [[250, 226], [262, 231], [240, 233], [118, 240], [384, 238]]) { P.ellipse(x, y, 6, 4, 0x8a5e52); P.ellipse(x - 1, y - 1, 4, 2, 0xc4907c); }
    D.drawCrowd(f, s, A.mem, 'camp', 18, (i) => {
      const side = i % 2 ? 1 : -1, d = 44 + Math.floor(i / 2) * 17 + h2(i, 61) * 8;
      if (n === 1) return { x: 20 + i * 25, y: 172 + h2(i, 62) * 60, scale: 2, dir: 1, look: 'down', pose: i % 3 ? 'sit' : 'stand', hold: i % 6 === 0 ? 'jar' : null };
      if (n === 8) return { x: 210 + i * 14 + h2(i, 63) * 10, y: 176 + h2(i, 62) * 50, scale: 2, dir: 1, look: 'ahead' };
      if (n === 9) return { x: 60 + (i % 6) * 26 + Math.floor(i / 6) * 9, y: 180 + Math.floor(i / 6) * 20, scale: 2, dir: 1, hold: 'staff', who: ['shem', 'jabal', 'nahor', 'lot', 'cainan', 'son'][i % 6] };
      const tight = n === 4 ? 0.72 : n === 3 ? 0.9 : 1;
      return { x: 248 + side * d * tight, y: 178 + h2(i, 62) * 56, scale: 2, dir: -side, pose: n === 3 && i % 3 === 0 ? 'kneel' : 'stand', hand: n === 2 && i % 3 === 0 ? [9, -13] : n === 3 && i % 4 === 1 ? [3, -21] : n === 4 && i % 2 === 0 ? [4, -25] : null, hold: n === 4 && i % 2 === 0 ? 'hammer' : null, look: n === 3 && i % 3 === 0 ? 'down' : 'ahead' };
    });
    // Amalek comes in on the rear of the camp out of the dust
    const raid = s.track('raid', n === 8 ? 1 : 0, 3);
    if (raid > 0.01) for (let i = 0; i < 14; i++) { const x = Math.round(lerp(-60, 76, raid) + (i % 7) * 19), y = 168 + Math.floor(i / 7) * 24 + (i % 7) * 3; D.person(D.scaled(f.at(1, { reveal: raid }), x, y, 2), x, y, { who: i % 2 ? 'lamech' : 'phichol', figure: 'crowd', cloth: [0x6a3a3a, 0x4c2a30, 0x301c24], dir: 1, hold: 'staff', pose: 'walk', frame: t * 6 + i }); }
    D.drawCast(f, s, A.mem, war && n === 8 ? {} : {
      moses: { x: n === 9 ? 330 : 248, y: 236, scale: 3, hold: 'staff', dir: n === 9 ? -1 : n === 3 ? -1 : 1, look: n === 4 ? 'up' : 'ahead', pose: n === 4 ? 'kneel' : 'stand', hand: n === 2 ? [9, -12] : n === 9 ? [9, -16] : n === 4 ? [6, -16] : null },
      ...(n === 9 ? { joshua: { person: 'lot', cloth: [0xe0b060, 0xb48440, 0x7c582e], x: 262, y: 238, scale: 3, dir: 1, hold: 'staff' } } : {}) }, { moses: 248, joshua: 180 });
  }

  // ================================================================ the cleft in Horeb (17:5-7)
  const MOUTH = [246, 128];
  function paintCleft(k) {
    const L = k.layer(520, 270);
    const halfAt = (y) => (y < 100 ? 26 + (100 - y) * 0.34 : 26 + (y - 100) * 0.34);
    for (let y = 0; y < 270; y++) for (let x = 0; x < 520; x++) {
      const cx = 266 + Math.sin(y / 38) * 9, d = x - cx, half = halfAt(y) + (vnoise(y / 9, d < 0 ? 1 : 2, 3110) - 0.5) * 22;
      if (Math.abs(d) < half && y < 62) continue; // the slit of sky
      if (Math.abs(d) < half) { // the back of the cleft: the rock itself, lit
        if (y > 176) { const p = (y - 176) / 94; L.put(x, y, h2(x >> 1, y) > 0.93 ? 0xe8d0b8 : mixc(0xc8a890, 0x9c7c74, p)); continue; }
        const b = (y + Math.abs(d) * 0.7 + vnoise(x / 9, y / 15, 3111) * 16) / 17, face = Math.floor(b) % 2;
        L.put(x, y, b % 1 < 0.12 ? 0x7c4c50 : face ? 0xdc9c7c : 0xc88468);
        continue;
      }
      // the two walls: great leaning slabs, the left in shadow, the right catching light at its edge
      const out = Math.abs(d) - half, side = d < 0 ? 0 : 1, tier = Math.floor((y + out * (side ? 0.5 : 0.35) + 40 + vnoise(out / 50, side, 3112) * 26) / 58);
      const wide = 30 + h2(tier, side + 3) * 34, slab = out + h2(tier, side + 5) * 40 + y * 0.12, f1 = Math.floor(slab / wide) + tier * 7, u = (slab % wide) / wide;
      const tone = clamp((d < 0 ? 0.25 : 0.55) + (0.5 - u) * 0.5 - Math.abs(d) / 700 + (bayer(x, y) - 0.5) * 0.18 + (h2(f1, 9) - 0.5) * 0.2, 0, 1);
      L.put(x, y, out < 3 ? (side ? 0xc88c88 : 0x5c4456) : mixc(0x382a40, 0xa87078, tone));
    }
    return L;
  }
  function cleft(f, s, A, t, v, n) {
    f.camera(0, 0);
    D.shine(f, 310, 14, { r: 9, halo: 60 });
    f.layer(A.cleft, 1, { x: -20 });
    const flow = s.track('flow', n === 7 || (n === 6 && v > 2.6) ? 1 : 0, 2.6);
    if (flow > 0.01) {
      const P = f.at(1, { shadow: false }).as('water'), end = lerp(MOUTH[1], 272, flow);
      for (let y = MOUTH[1]; y < end; y++) {
        const fall = y < 184, half = fall ? 6 + (y - MOUTH[1]) * 0.1 : 12 + (y - 184) * 0.62 + Math.sin(y / 7) * 2, cx = MOUTH[0] + (fall ? 0 : Math.sin(y / 20) * 3 - 1);
        for (let x = Math.round(cx - half); x <= cx + half; x++) { const m = fall ? (x * 5 + Math.floor(y / 3 - t * 16)) % 7 : (Math.floor(x / 3) * 3 + Math.floor(y * 1.4 - t * 14)) % 11; P.put(x, y, m === 0 ? 0xf4fcfc : m < 3 ? 0xa8dce0 : Math.abs(x - cx) > half - 2 ? 0xe0f4f4 : fall ? 0x78bccc : 0x5098b4); }
      }
    }
    // the LORD stands before him there on the rock: a brightness, no figure
    if (n >= 5) f.light(MOUTH[0] + 10, 100, 100, (n === 6 ? 1.1 : 0.4) * s.p('17:6', 2.5), 1);
    const drink = n === 7;
    D.drawCrowd(f, s, A.mem, 'cleft', 14, (i) => {
      const side = i % 2 ? 1 : -1, j = Math.floor(i / 2);
      if (i < 6) return { who: ['amram', 'nahor', 'cainan', 'jabal', 'lot', 'son'][i], old: i % 2 === 0, x: 246 + side * (n === 5 ? 20 + j * 18 : 74 + j * 22), y: n === 5 ? 262 - j * 8 : 226 + j * 12, scale: 3, dir: -side, look: drink ? 'down' : n === 5 ? 'up' : 'ahead', pose: drink ? 'kneel' : 'stand', hand: n === 6 && j === 1 && v > 3 ? [6, -20] : null };
      return drink ? { x: 246 + side * (40 + (i - 6) * 7), y: 192 + (i - 6) * 5, scale: 2, dir: -side, pose: i % 4 < 2 ? 'kneel' : 'stand', look: 'down', smile: true } : null;
    });
    const hit = n === 6 && v > 1.4;
    D.drawCast(f, s, A.mem, { cmoses: { person: 'moses', x: n === 5 ? 262 : n === 6 ? 292 : 320, y: n === 5 ? 226 : 208, scale: 3, dir: -1, hold: 'staff', look: n === 5 ? 'up' : 'ahead', hand: n === 6 ? (v < 1.4 ? [3, -26] : v < 2.4 ? [11, -17] : null) : null } }, { cmoses: 262 });
    A.hit = hit && v < 3;
  }

  // ================================================================ behind the three on the hill (17:10-16)
  const VAL = 112;
  function paintHill(k) {
    const far = k.layer(560, 270), top = k.layer(560, 120);
    D.paintRange(far, { ridge: (x) => 84 - Math.exp(-(((x - 420) / 90) ** 2)) * 30 - Math.exp(-(((x - 80) / 70) ** 2)) * 24 + vnoise(x / 13, 0, 3120) * 9, cols: [0xd8a884, 0xbc8c78, 0x9c7070, 0x7c5868], foot: 0xe8c898, grain: 20, light: -1, seed: 3121 });
    D.paintLand(far, { top: 0, line: VAL, seed: 3122, cols: [0xecd09c, 0xe4c48c, 0xd8b47c, 0xcca470, 0xc09464], marks: [['stone', 2, [0xf4e0b4, 0xb08c60, 0x7c6048]]], over: (x, wy) => D.trail(x, wy, 280 + Math.sin(wy / 12) * 34, 7, [0xf4e4c0, 0xe0c8a0], 3123) });
    for (let x = 0; x < 560; x++) {
      const e = Math.round(34 + ((x - 270) / 260) ** 2 * 70 + (vnoise(x / 11, 0, 3124) - 0.5) * 12);
      for (let y = Math.max(0, e); y < 120; y++) { const d = y - e, slab = (x + d * 0.9 + vnoise(x / 40, y / 20, 3125) * 30) % 37; top.put(x, y, d < 2 ? 0xf0b888 : d < 4 ? 0xa86c60 : slab < 2 ? 0x32242e : mixc(0x7c5254, 0x443040, clamp(d / 80 + slab / 90 + (bayer(x, y) - 0.5) * 0.2, 0, 1))); }
    }
    return { far, top };
  }
  const MX = 238, MY = 224;
  function hill(f, s, A, t, v, n) {
    f.camera(0);
    const sunY = s.track('hsun', n <= 11 ? 34 : n === 12 ? (v < 2 ? 60 : 84) : n === 13 ? 88 : 130, n === 12 ? 5 : 3);
    if (n < 14) D.shine(f, n <= 11 ? 160 : 250, sunY, { r: n >= 12 ? 17 : 12, halo: 120, cols: n >= 12 ? [0xffe0a0, 0xffa050] : undefined }); else { D.overcast(f); D.drawStars(f, t, A.stars, 0.5); }
    f.layer(A.hill.far, 1, { x: -30 });
    // the battle: two crowds locked, the line between them moving with his hand
    const up = n === 10 ? 0.5 : n === 11 ? (v < 4.5 ? 0.85 : 0.1) : n === 12 ? (v < 1.5 ? 0.25 : 0.75) : 1;
    const line = s.track('line', lerp(130, 350, up), n === 13 ? 4 : 3), fighting = n >= 10 && n <= 13, arm = s.track('arm', n === 11 ? (v < 4 ? 1 : 0) : n === 12 ? (v < 2 ? 0.2 : 1) : n === 13 ? 1 : 0, 1.8);
    if (n <= 13) for (let i = 0; i < 90; i++) {
      const ours = i % 2 === 0, d = 5 + h2(i, 71) ** 1.6 * 100, y = Math.round(VAL + 10 + h2(i, 72) * 66), rush = Math.sin(t * 3 + i * 1.7) * 3, x = Math.round(line + (ours ? -d : d) + rush + (n === 13 && !ours ? s.p('17:13', 4) * 90 : 0));
      const away = n === 13 && !ours, B = f.at(1);
      D.person(B, x, y, { who: ours ? D.FOLK[i % 11] : 'lamech', figure: 'crowd', cloth: ours ? undefined : [0x6a3438, 0x4a262e, 0x2e1a22], dir: ours ? 1 : away ? 1 : -1, pose: 'walk', frame: t * 6 + i, hold: 'staff', blink: true });
    }
    if (fighting) { const jx = Math.round(line - 10), C = f.at(1); D.person(D.scaled(C, jx, 186, 2), jx, 186, { who: 'lot', figure: 'joshua', cloth: [0xf0c060, 0xc89040, 0x8a602e], dir: 1, hold: 'staff', hand: Math.sin(t * 3) > 0 ? [6, -20] : [10, -14] }); }
    f.layer(A.hill.top, 1, { x: -30, y: 180 });
    // the stone they put under him (17:12), and the altar afterwards (17:15)
    const stone = s.track('stone', n >= 12 ? 1 : 0, 1.2), P = f.at(1, { reveal: stone }), seated = n === 12 || n === 13;
    if (stone > 0.02 && n < 14) { P.ellipse(MX - 4, MY - 6, 25, 10, 0x5a4048); P.ellipse(MX - 6, MY - 10, 21, 7, 0xa87c70); }
    const altar = s.track('altar', n >= 15 ? 1 : 0, 3);
    if (altar > 0.01) {
      const B = f.at(1).as('altar');
      for (let r = 0; r < 6 * altar; r++) for (let c = 0; c < 6; c++) { const x = 226 + c * 13 + (r % 2) * 5 - 2, y = 226 - r * 9; B.rect(x, y - 8, 12, 8, [0xa8786a, 0x8c6058, 0xb88878][(r * 5 + c * 3) % 3]); B.rect(x, y - 8, 12, 1, 0xdca890); B.rect(x + 11, y - 8, 1, 8, 0x5a3c40); }
      const F = f.at(1, { reveal: altar }); D.fire(F.as('fire'), t, 264, 174, 14, 26 * altar, altar); f.light(264, 164, 170, 1 * altar, 1);
      // his staff set up beside it like a banner-pole (17:15)
      if (n >= 15) { const S = F.as('banner'); S.rect(318, 118, 3, 108, 0x6a4a34); S.poly([[318, 112], [326, 108], [330, 114], [324, 118]], 0x6a4a34); }
    }
    const O = { fade: 1.4, wind: 1, walk: () => ({ pace: 30, max: 3 }) };
    if (n <= 13) {
      const start = { hmoses: 300, haaron: 390, hur: 90 };
      const hands = [Math.round(lerp(4, 4, arm)), Math.round(lerp(-9, seated ? -20 : -30, arm))];
      const moses = { person: 'moses', x: MX, y: seated ? MY - 12 : MY, z: 1, scale: 4, dir: 1, pose: seated ? 'sit' : 'stand', look: n === 11 && arm < 0.4 ? 'down' : 'ahead', hand: n === 10 ? [5, -12] : seated ? [5, -26] : hands, hold: 'staff' };
      const helpers = { haaron: { person: 'aaron', x: seated ? MX + 54 : 330, y: MY + 6, z: 2, scale: 4, dir: -1, hand: seated ? [9, -29] : n === 11 && v > 4.5 ? [8, -10] : null }, hur: { person: 'jared', x: seated ? MX - 62 : 142, y: MY + 6, z: 0, scale: 4, dir: 1, hand: seated ? [10, -28] : null } };
      D.drawCast(f, s, A.mem, { hmoses: moses, ...helpers }, start, O);
      // his other arm, raised and held by Hur
      if (seated && stone > 0.5) { const Q = f.at(1).as('moses'); Q.line(MX - 8, MY - 46, MX - 21, MY - 108, 0xa86a4c, 5); Q.rect(MX - 25, MY - 116, 8, 8, 0xc88a64); }
    } else {
      D.drawCast(f, s, A.mem, {
        wmoses: { person: 'moses', x: n === 14 ? 200 : 164, y: 230, scale: 4, dir: 1, pose: n === 14 ? 'sit' : n === 16 ? 'stand' : 'stand', look: n === 14 ? 'down' : n === 16 ? 'up' : 'ahead', hand: n === 14 ? [8, Math.sin(t * 5) > 0 ? -8 : -7] : n === 15 ? [9, -14] : [7, -20] },
        ...(n === 14 ? { wjoshua: { person: 'lot', cloth: [0xf0c060, 0xc89040, 0x8a602e], x: 316, y: 232, scale: 4, dir: -1, pose: 'kneel' } } : {}) }, { wmoses: 200, wjoshua: 380 }, O);
      if (n === 14) { const S = f.at(1).as('scroll'); S.rect(222, 196, 34, 20, 0xf4e8cc); S.rect(220, 194, 38, 3, 0xb89868); S.rect(220, 215, 38, 3, 0xb89868); for (let i = 0; i < 4; i++) S.rect(225, 200 + i * 4, Math.round(26 * clamp((v - i * 0.9) / 0.9, 0, 1)), 1, 0x5a4034); f.light(238, 190, 110, 0.8, 1); }
    }
    A.dust = fighting ? line : 0;
  }

  D.scene({
    id: 'rephidim',
    textArea: 'top',
    verses: {
      '17:1': 'Rephidim, under walls of granite: cracked earth, empty jars, and no water to drink.',
      '17:2': 'They close in on Moses, hands out: give us water. Why do you put the LORD to the test?',
      '17:3': 'Some fall to their knees: did you bring us out of Egypt to kill us and our children with thirst?',
      '17:4': 'Stones are in their hands. Moses kneels and cries to the LORD: what shall I do with this people?',
      '17:5': 'He goes on ahead with the elders, rod in hand, into a narrow cleft in the rock.',
      '17:6': 'Light rests on the rock of Horeb. Moses strikes it before the elders, and water pours out.',
      '17:7': 'The stream runs down the cleft and the people drink; he names it Massah and Meribah, for they asked: is the LORD among us, or not?',
      '17:8': 'Amalek comes out of the dust and falls on the camp.',
      '17:9': 'Moses sends Joshua out with chosen men: tomorrow I will stand on the top of the hill with the rod of God.',
      '17:10': 'Morning on the hilltop: Moses, Aaron and Hur look down on Joshua’s men meeting Amalek in the valley.',
      '17:11': 'While his hand is up, Israel drives forward; when it sinks, Amalek pushes them back.',
      '17:12': 'They seat him on a stone, and Aaron and Hur hold up his hands, one on each side, until the sun goes down.',
      '17:13': 'In the last light Amalek breaks and runs before Joshua.',
      '17:14': 'Dusk: Moses writes it in a book, and reads it in Joshua’s hearing.',
      '17:15': 'He builds an altar on the hill, and names it The LORD is my banner.',
      '17:16': 'He lifts his hand toward the throne of the LORD, over the darkening valley.',
    },
    setup(k) {
      const tents = [[0x8e6a58, 0x6a4c44, 0x48343a], [0xa88468, 0x80604e, 0x584038], [0x7a5650, 0x5a3e40, 0x3c2a32]].map((cols, i) => D.paintTent(k, { w: 58 + i * 8, h: 28 + i * 2, poles: 3, cols }));
      return { mem: {}, tents, camp: paintCamp(k), cleft: paintCleft(k), hill: paintHill(k), stars: D.makeStars(80, 520, 80) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = Number(s.cur.split(':')[1]), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n, v), { camp: 148, cleft: 90, hill: VAL }[where], 3);
      f.haze = 0.1; f.wash = 0.55;
      A.hit = false; A.dust = 0;
      ({ camp, cleft, hill })[where](f, s, A, t, v, n);
      A.where = where; A.n = n;
    },
    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'cleft' && A.hit) D.particles(t, 0.02, 0.5, (i, age, u) => { const a = 0.7 * (1 - u); f.add(MOUTH[0] + (h2(i, 1) - 0.5) * 90 * age, MOUTH[1] - 10 + (h2(i, 2) - 0.3) * 60 * age, a, a, a * 0.9); });
      if (n === 8) D.haze(f, t * 3, 140, 220, 0xc89068, 0.4, 1);
      if (n <= 4) D.haze(f, t, 140, 180, 0xf4dcac, 0.22, 0.6);
      if (A.dust) D.particles(t, 0.16, 4, (i, age, u) => f.puff(A.dust + (h2(i, 3) - 0.5) * 190, 128 + h2(i, 4) * 50 - age * 3, 5 + age * 3, 0.3 * (1 - u), 0xf0d4a0));
      if (n >= 15) D.particles(t, 0.12, 3, (i, age) => f.add(264 + Math.sin(i + age * 2) * 12, 160 - age * 26, 0.6, 0.35, 0.12));
    },
  });
})(globalThis.Diorama);
