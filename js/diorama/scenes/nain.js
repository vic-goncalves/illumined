// Luke 7:1-35. An avenue of gold poplars with a white synagogue at the end of it, and a sickroom hung with gauze. A slope of blue flax
// below a town gate, where a funeral coming down meets a crowd coming up. A barred window at the foot of a black wall. A great arch of red
// rock, and in the desert beyond it whatever the people once went out to see. The dyers' street, long cloths blowing over children at play.
// Its own: two crowds that meet in the rain, and one touch that stops them.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const { pick, fill, stone } = D.luke;
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (n) => (n === 2 || n === 10 ? 'gauze' : n <= 9 ? 'avenue' : n <= 17 ? 'flax' : n <= 19 ? 'bars' : n <= 30 ? 'arch' : 'dyers');
  const own = (key, from, cloth) => { D.PEOPLE[key] = { ...D.PEOPLE[from], cloth }; };
  own('nainElderA', 'eli', [0xf0e0c8, 0xc4a890, 0x8c7470]); own('nainElderB', 'haran', [0x9cb4c8, 0x64809c, 0x445870]); own('nainCenturion', 'lot', [0xe05c4c, 0xac3840, 0x702634]); own('nainServant', 'gideon', [0xf4ecdc, 0xd4c4b8, 0x9c8c90]);
  own('nainWidow', 'naomi', [0x5c5874, 0x3f3c58, 0x2a283f]); own('nainSon', 'abel', [0xfcf8f0, 0xe0d8d4, 0xb0a4ac]); own('nainDiscA', 'shem', [0xc8a878, 0x94785c, 0x64504a]); own('nainDiscB', 'jabal', [0x94a48c, 0x64786c, 0x44544f]);
  own('nainFriend', 'nahor', [0xd89c54, 0xa46c44, 0x6c4840]); own('nainPrince', 'haran', [0xf4a0c8, 0xc85c98, 0x843c70]);
  const WHITE = [0xffffff, 0xd8d0c4], STEEL = [0xe4e8f0, 0x8c98b0], AU = [0xf4d070, 0xc89038];

  const SKIES = {
    gold: { cols: [0x6ca4cc, 0x98c4d8, 0xc8dcd8, 0xf0ecd0, 0xfff8dc], amb: [1.02, 0.96, 0.86] },
    gauze: { cols: [0x142044, 0x20345c, 0x34507c, 0x5c7898, 0x8ca0ac], amb: [0.44, 0.44, 0.6] },
    well: { cols: [0x5c84b4, 0x98acc8, 0xdcc4c0, 0xf8dcb0, 0xfff4cc], amb: [0.84, 0.76, 0.76] },
    rain: { cols: [0x404c60, 0x5c687c, 0x788494, 0x949ca4, 0xacb0b0], amb: [0.68, 0.72, 0.84] },
    clearing: { cols: [0x4c6c94, 0x7c9cb8, 0xb4c4cc, 0xf0dcb8, 0xfff0c0], amb: [1, 0.94, 0.86] },
    bars: { cols: [0x0c1434, 0x142450, 0x203c6c, 0x3c5c84, 0x647c94], amb: [0.4, 0.44, 0.66] },
    desert: { cols: [0x3c7cbc, 0x74acd0, 0xb8d0d4, 0xf0e4c8, 0xfff0c8], amb: [0.98, 0.92, 0.88] },
    storm: { cols: [0x54586c, 0x787880, 0xa49c94, 0xccb89c, 0xe8d0a4], amb: [0.76, 0.72, 0.76] },
    street: { cols: [0x4090d0, 0x70b0dc, 0xa8d0e4, 0xd8e8e4, 0xf8f8ec], amb: [1.04, 1.02, 0.98] },
  };
  const skyOf = (n) => (n === 2 ? 'gauze' : n === 10 ? 'well' : n <= 9 ? 'gold' : n <= 13 ? 'rain' : n <= 17 ? (n === 14 ? 'rain' : 'clearing') : n <= 19 ? 'bars' : n <= 30 ? (n === 24 ? 'storm' : 'desert') : 'street');

  // ---------------------------------------------------------------- the avenue
  const VY = 164;
  function paintAvenue(k) {
    const back = k.layer(480, 270), near = k.layer(480, 270), LEAF = [0xfff4a0, 0xfcd850, 0xe8ac38, 0xc07c34, 0x88543a], BARK = [0xfffaf0, 0xe4dcd4, 0xb8b0b8, 0x847c90, 0x5c5870];
    fill(back, 0, VY, 480, 270, (x, y) => { // the road, crossed by the shadows of the trunks, and grass full of fallen leaves
      const p = (y - VY) / 106, half = 14 + p * 150, dx = x - 240, lit = D.mod(Math.log(p + 0.05) * 4.6 - dx * 0.004 / (p + 0.1), 1) > 0.34;
      if (Math.abs(dx) < half) return pick([0xfff4d0, 0xf0d8a8, 0xccaa84, 0xa08074], (lit ? 0.4 : 2) + (vnoise(x / (4 + p * 20), y / 3, 8001) - 0.5) + (Math.abs(dx) > half - 3 ? 1 : 0), x, y);
      return h2(x, y) < 0.3 - p * 0.06 ? pick(LEAF, h2(y, x) * 2.6, x, y) : pick([0xc8d070, 0x94ac50, 0x64843f, 0x44643c], (lit ? 0.5 : 1.8) + p * 0.5 + (vnoise(x / 9, y / 4, 8002) - 0.5) * 1.2, x, y);
    });
    // far off at the end of the road, a small white front with a door
    fill(back, 206, 118, 275, VY + 3, (x, y) => { const a = Math.abs(x - 240), top = 140 - Math.max(0, 34 - a) * 0.5; if (a > 32 || y < top) return null; if (y < 141) return pick(BARK, a > 30 - (140 - y) * -2 ? 0 : 0.6, x, y); if (a < 5 && y > 148) return 0x5c4c58; return pick([0xffffff, 0xf4e8dc, 0xd0c0c0], (D.mod(x - 208, 9) < 5 ? 0.2 : 1.7) + (y < 143 ? 0.8 : 0), x, y); });
    for (let i = 9; i >= 0; i--) for (const side of [-1, 1]) {
      const p = 0.78 ** i, L = i < 2 ? near : back, x0 = 240 + side * (22 + 218 * p), foot = VY + 2 + 88 * p, w = 1.2 + 11 * p, haze = i * 0.09;
      for (let y = Math.max(0, Math.round(foot - 196 * p - 22)); y < foot; y++) { const u = (foot - y) / 200, ww = w * (1 + Math.max(0, 1 - (foot - y) / (16 * p)) * 0.6) * (1 - u * 0.2); for (let d = -ww; d <= ww; d++) { const q = d / ww, scar = h2(Math.floor(y / (5 * p + 2)), i * 2 + side) > 0.72 && Math.abs(q) < 0.8; L.put(x0 + d + Math.sin(y / 60 + i) * 2 * p, y, D.mixc(pick(BARK, 1.2 + q * 1.7 + (scar ? 1.8 : 0) + (vnoise(x0 + d, y / 6, 8003) - 0.5), x0 + d, y), 0xfff4d0, clamp(haze, 0, 0.6))); } }
      const n = 5 + Math.round(p * 5); for (let c = 0; c < n; c++) { const cx = x0 + (h2(c, i * 7 + side) - 0.5) * 110 * p - side * 10 * p, cy = foot - (100 + h2(c, i * 7 + side + 3) * 120) * p - 26, r = (20 + h2(c, i * 7 + side + 5) * 18) * p + 4; for (let q = 0; q < 520 * p + 60; q++) { const a = h2(q, c * 9 + i) * 6.283, rr = Math.sqrt(h2(q, c * 9 + i + 50)) * r, x = cx + Math.cos(a) * rr * 1.1, y = cy + Math.sin(a) * rr * 0.9, s0 = p > 0.45 ? 2 : 1; L.rect(x, y, s0, s0, D.mixc(pick(LEAF, clamp(1.3 + (y - cy) / r * 1.5 + side * -0.4 + (h2(q, c + 99) - 0.5) * 1.8, 0, 4), x, y), 0xfff8d8, clamp(haze, 0, 0.5))); } }
    }
    return { back, near };
  }
  const size = (y) => Math.max(1, Math.round((y - VY) / 35 * 4) / 4);
  function movers(f, s, list) { // people who grow as they come down the road
    const out = list.map((o) => { const [x, y] = s.track(`${o.key}At`, [o.x, o.y], o.dur || 4); return { ...o, px: Math.round(x), py: Math.round(y), going: Math.hypot(o.x - x, o.y - y) > 1.5, shown: s.track(`${o.key}On`, o.gone ? 0 : 1, 0.7) }; }).sort((a, b) => a.py - b.py);
    for (const o of out) if (o.shown > 0.02) { const z = o.z || size(o.py), P = f.at(1, { reveal: o.shown }), opts = { ...o, pose: o.going ? 'walk' : o.pose || 'stand', frame: s.now * 4 + o.key.length, blink: (s.now + o.key.length) % 4.4 < 0.12, scale: z }; D.person(D.scaled(P, o.px, o.py, z), o.px, o.py, opts); if (o.held) D.drawHeld(P, o.px, o.py, opts); }
  }
  function avenue(f, s, A, t, v, n) {
    f.camera(0); D.shine(f, 122, 60, { r: 11, halo: 170 }); f.layer(A.avenue.back, 1); f.light(240, 156, 80, 0.5, 1);
    const L = [], J = n === 1 ? (v < 0.3 ? [240, 262] : [232, 232]) : n <= 5 ? [208, 234] : [214, 226];
    L.push({ key: 'ajesus', who: 'jesus', x: J[0], y: J[1], dir: n === 9 && v > 2 ? -1 : 1, look: n === 9 && v < 2 ? 'up' : 'ahead', hand: n === 9 && v > 2.4 ? [8, -17] : null, smile: n === 9 });
    [['peter', -42, 6], ['andrew', -66, 12], ['john', -88, 2]].forEach(([who, dx, dy]) => L.push({ key: `a${who}`, who, x: J[0] + dx, y: J[1] + dy + (n === 1 && v < 0.3 ? 4 : 0), dir: 1 }));
    const eld = n >= 3 && n <= 5; ['nainElderA', 'nainElderB'].forEach((who, i) => L.push({ key: who, who, old: true, turban: WHITE, gone: !eld && n !== 6, x: n === 3 && v < 0.3 ? 236 + i * 6 : n === 6 ? 250 + i * 26 : 254 + i * 32, y: n === 3 && v < 0.3 ? 182 : n === 6 ? 214 : 234 + i * 5, dir: n === 5 && v > 1 ? 1 : -1, hand: n === 3 ? [8, -13] : n === 4 ? [7, -16 - (Math.sin(v * 2 + i) > 0 ? 3 : 0)] : n === 5 && !i ? [9, -19] : null }));
    if (n === 5) f.light(240, 148, 60, clamp(v - 1, 0, 1), 1);
    const fr = n >= 6; [0, 1].forEach((i) => L.push({ key: `fr${i}`, who: i ? 'nainServant' : 'nainFriend', gone: !fr, x: n === 6 && v < 1.2 ? 236 + i * 7 : 272 + i * 34, y: n === 6 && v < 1.2 ? 176 : 226 + i * 6, dir: -1, look: n === 7 && v > 2 ? 'down' : 'ahead', hand: n === 6 ? [8, -17] : n === 7 ? [4, -14] : null }));
    // far down the road, the captain with his men: go, and he goes; come, and he comes
    L.push({ key: 'cap', who: 'nainCenturion', turban: STEEL, gone: n !== 8 && n !== 7 && n !== 6, x: 262, y: 190, z: 1.25, dir: -1, look: n === 7 ? 'down' : 'ahead', hand: n === 8 ? (v < 2.4 ? [9, -18] : [5, -20]) : [3, -14] });
    if (n === 8) { const go = v > 1; L.push({ key: 'solA', who: 'nainCenturion', turban: STEEL, hold: 'staff', x: go ? 160 : 232, y: 192, z: 1.25, dir: -1, dur: 3 }); L.push({ key: 'solB', who: 'nainCenturion', turban: STEEL, hold: 'staff', x: v > 3 ? 292 : 372, y: 196, z: 1.25, dir: -1, dur: 2.6 }); f.light(258, 176, 60, 0.7, 1); }
    f.light(J[0], J[1] - 26, 70, 0.4, 1);
    movers(f, s, L); f.layer(A.avenue.near, 1.05);
    A.leaves = true;
  }

  // ---------------------------------------------------------------- the sickroom, hung with gauze
  function paintGauze(k) {
    const L = k.layer(480, 270), veil = k.layer(260, 190), C = [0xd8d8e4, 0xa4a8c4, 0x74789c, 0x505478, 0x383a5c, 0x262844];
    fill(L, 0, 0, 480, 270, (x, y) => { if (y > 212) return pick(C, 2.6 + Math.abs(x - 230) / 200 + (D.mod(x + (y - 212) * (x - 240) * -0.012, 34) < 1.4 || y === 230 || y === 250 ? 0.9 : 0) + (vnoise(x / 20, y / 5, 8101) - 0.5), x, y); const wx = Math.abs(x - 410) < 26 && y > 74 && y < 146; if (wx) return Math.abs(x - 410) < 1.5 || Math.abs(y - 108) < 1.5 ? 0x383a5c : null; if (Math.abs(x - 410) < 31 && y > 69 && y < 151) return pick(C, 1, x, y); return pick(C, 3.3 + (vnoise(x / 40, y / 30, 8102) - 0.5) + (y > 196 ? (y > 200 ? -1 : 0.8) : 0) + (y < 24 ? 1 : 0), x, y); });
    // a canopy: a ring near the ceiling, and thin cloth falling from it in long folds
    for (let y = 0; y < 190; y++) for (let x = 0; x < 260; x++) { const u = y / 190, half = 14 + 108 * Math.pow(u, 0.62), d = (x - 130) / half; if (Math.abs(d) > 1) continue; const open = Math.abs(d + 0.05) < 0.3 * u && y > 70, fold = Math.sin(Math.asin(clamp(d, -1, 1)) * 13 + y / 60); if (open) continue; if (bayer(x, y) < 0.4 + Math.abs(d) * 0.4 + fold * 0.16) veil.put(x, y, pick([0xffffff, 0xe8ecf8, 0xc0c8e0, 0x98a0c4], 0.8 + d * 0.8 - fold * 0.8, x, y)); }
    return { L, veil };
  }
  function gauze(f, s, A, t, v, n) {
    const G = A.gauze, P = f.at(1), two = { scale: 2 }, cast = {}, well = n === 10;
    f.camera(0); if (well) D.shine(f, 424, 96, { r: 10, halo: 120 }); else { D.overcast(f); D.drawStars(f, t, A.stars, 1); }
    f.layer(G.L, 1); D.luke.lamp(f, P, t, 344, 200, well ? 0.4 : 1, 170); P.rect(332, 200, 26, 3, 0x74789c); P.rect(343, 203, 4, 24, 0x505478);
    P.rect(150, 222, 150, 8, 0xe8e4ec); P.rect(150, 230, 150, 3, 0x9c9cb8); P.rect(152, 233, 5, 12, 0x505478); P.rect(293, 233, 5, 12, 0x505478); P.rect(154, 214, 24, 9, 0xfcfcff);
    const sit = well && v > 1.2; if (sit) D.person(D.scaled(P, 206, 222, 2), 206, 222, { who: 'nainServant', dir: 1, pose: v > 4 ? 'stand' : 'sit', smile: true, look: v > 4 ? 'ahead' : 'up', hand: [7, -17], blink: t % 4 < 0.1 }); else { D.person(D.scaled(P, 212, 222 + 0, 2), 212, 222, { who: 'nainServant', dir: 1, pose: 'lie', blink: true }); P.rect(200, 215, 60, 8, 0xc8cce0); }
    f.warmColor = well ? [1, 0.88, 0.66] : [1, 0.76, 0.48]; f.light(214, 200, 110, well ? 0.95 : 0.4, 1);
    cast.gcap = { ...two, person: 'nainCenturion', x: well ? 344 : 340, y: 246, dir: -1, look: well ? 'ahead' : 'down', pose: !well && v > 2.6 ? 'kneel' : 'stand', hand: well ? [6, -16] : [4, -16], smile: well };
    if (well) [0, 1].forEach((i) => { cast[`gf${i}`] = { ...two, person: i ? 'nainServant' : 'nainFriend', x: v < 0.3 ? 460 : 384 + i * 34, y: 246 - i * 4, dir: -1, hand: v > 3 ? [4, -20] : null }; });
    D.drawCast(f, s, A.mem, cast, { gcap: 316, gf0: 460, gf1: 470 }, { fade: 0.7, walk: () => ({ pace: 40, max: 2.6 }) });
    f.layer(G.veil, 1, { x: 96 + Math.round(Math.sin(t * 0.7) * 1.4), y: 24 });
  }

  // ---------------------------------------------------------------- the slope of flax under Nain
  const HILL = (x) => 118 + 112 * D.smooth(clamp((x - 70) / 330, 0, 1)) + 3 * Math.sin(x / 27), PATHY = (x) => Math.round(HILL(x) + 12);
  function paintFlax(k) {
    const L = k.layer(560, 200), far = k.layer(560, 100), gate = k.layer(150, 150), B = [0xd4e0ff, 0x94a8f0, 0x6478d0, 0x4854a0], G = [0xb4cc90, 0x7ca070, 0x547c5c, 0x3c5c4c], S = [0xf4e8dc, 0xd0bcb4, 0xa49098, 0x74687c, 0x504a64];
    D.paintRange(far, { ridge: (x) => 60 - 46 * Math.exp(-(((x - 420) / 80) ** 2)) + 5 * Math.sin(x / 30), cols: [0xa8bcc8, 0x7c98b0, 0x5c7c98, 0x466080], foot: 0xc4ccd0, grain: 28, seed: 8201 });
    fill(L, 0, 0, 560, 200, (x, y0) => { const y = y0 + 80, sx = x - 40, d = y - HILL(sx); if (d < 0) return null; const p = clamp(d / 110, 0, 1); if (Math.abs(d - 11) < 6) return pick([0xe8dcc8, 0xc4b0a4, 0x94848c], 0.6 + (d > 15 ? 1 : 0) + (vnoise(x / 9, y / 2, 8202) - 0.5), x, y); const fl = vnoise(x / (7 + p * 16), y / (3 + p * 5), 8203); return h2(x, y) < 0.42 + (fl - 0.45) * 1.5 ? pick(B, h2(y, x) * 1.8 + p * 0.7, x, y) : pick(G, 0.8 + p * 1.4 + (fl - 0.5), x, y); });
    for (let i = 0; i < 260; i++) { const x = h2(i, 8204) * 560, y = 150 + h2(i, 8205) * 48, r = 1.4 + (y - 150) / 40; if (y + 80 < HILL(x - 40) + 34) continue; L.line(x, y, x, y + 7 + r * 3, 0x547c5c, 1); for (let a = 0; a < 5; a++) L.ellipse(x + Math.cos(a * 1.257) * r, y + Math.sin(a * 1.257) * r, r * 0.8, r * 0.8, a < 2 ? 0x94a8f0 : 0xb4c4ff); L.rect(x, y, 1, 1, 0xfff4b0); }
    fill(gate, 0, 0, 150, 150, (x, y) => { const tower = x > 34 && x < 124, top = tower ? 8 : 48; if (y < top) return null; if (y < top + 7 && D.mod(x, 14) < 7) return null; const dx = x - 80, d = y < 96 ? Math.hypot(dx / 22, (y - 96) / 26) : Math.abs(dx) / 22; if (d < 1) return pick([0x504a64, 0x3a3650, 0x28263c], (y - 70) / 34, x, y); if (d < 1.2) return pick(S, 0.8 + h2(Math.floor(y / 8), dx > 0 ? 1 : 2), x, y); return pick(S, 1.4 + (x > 104 ? 1.2 : 0) + stone(x, y, 11, 22, 8206), x, y); });
    return { L, far, gate, cyp: D.paintPlant(k, 'cypress', 8207, 1.1) };
  }
  function flax(f, s, A, t, v, n) {
    const F = A.flax, P = f.at(1), sun = s.track('sunOut', n >= 15 ? 1 : 0, 3), row = PATHY, MEET = 226;
    f.camera(0); if (n >= 15) D.shine(f, 356, 62, { r: 11, halo: 200 }); else D.overcast(f); D.drift(f, t, A.grey, 0.05, 3, { x: -60, y: 20, tint: sun > 0.5 ? [1.1, 1.06, 1] : [0.8, 0.84, 0.92] });
    f.layer(F.far, 0.05, { x: -40, y: 96 }); D.place(f, F.cyp, 196, HILL(196) + 2); f.layer(F.L, 1, { x: -40, y: 80 }); D.place(f, F.gate, 58, 132); D.place(f, F.cyp, 150, HILL(150) + 4);
    const cast = {}, two = { scale: 1.6 }, stop = n >= 13, bx = n === 11 ? 90 : n === 12 ? lerp(100, 184, clamp(v / 6, 0, 1)) : 190, arise = n >= 15 || (n === 14 && v > 5);
    // those who come up with him, from the right
    const jx = n === 11 ? (v < 0.3 ? 430 : 356) : n === 12 ? 330 : n === 13 ? 262 : n <= 15 ? 238 : 262;
    cast.fjesus = { ...two, person: 'jesus', x: jx, dir: -1, hand: n === 14 ? (v < 3 ? [10, -14] : [8, -20]) : n === 13 && v > 1.6 ? [9, -13] : n === 15 && v > 3 ? [8, -14] : null };
    ['peter', 'andrew', 'james', 'john'].forEach((who, i) => { cast[`f${who}`] = { ...two, person: who, x: jx + (n === 11 && v < 0.3 ? 20 : 30) + i * 19, dir: -1, hand: n === 16 && i % 2 ? [4, -20] : null }; });
    D.drawCrowd(f, s, A.mem, 'withhim', 9, (i) => { const x = Math.min(474, jx + 108 + i * 13); return x > 470 ? null : { x, y: row(x) + (i % 3) * 5 - 2, scale: 1.4, dir: n === 17 && v > 1.4 ? 1 : -1, look: n === 16 ? 'up' : 'ahead' }; }, { dur: 3 });
    // the dead man on his bier, four to carry him; his mother walks in front; the town behind
    if (n >= 12) {
      const by = row(bx) - 30, walk = n === 12 && v < 6, d0 = arise ? 6 : 0;
      for (const dx of [-34, 34]) for (const q of [0, 1]) { const x = Math.round(bx + dx + q * 6); D.person(D.scaled(P, x, row(x) - 3 + q * 6, 1.6), x, row(x) - 3 + q * 6, { who: ['shem', 'gideon', 'japheth', 'reuel'][(dx > 0 ? 2 : 0) + q], figure: 'crowd', dir: 1, pose: walk ? 'walk' : 'stand', frame: t * 3 + q, look: arise && n < 17 ? 'up' : 'down', hand: [5, arise ? -10 : -19] }); }
      const sl = (row(bx + 30) - row(bx - 30)) / 60, yy = by + d0 * 2.4; for (let x = -42; x <= 42; x++) for (let q = 0; q < 4; q++) P.put(bx + x, yy + x * sl + q, q ? 0x7c5c50 : 0xc89c74);
      if (n < 15 && !(n === 14 && v > 5)) { D.person(D.scaled(P, bx, Math.round(yy), 1.6), bx, Math.round(yy), { who: 'nainSon', dir: -1, pose: 'lie', blink: true, cloth: [0xffffff, 0xe4e0e8, 0xb8b4c4] }); } else if (n === 15 && v < 3.4 || n === 14) { D.person(D.scaled(P, bx, Math.round(yy) + 1, 1.6), bx, Math.round(yy) + 1, { who: 'nainSon', dir: 1, pose: 'sit', hand: [7, -14], blink: t % 4 < 0.1 }); }
      if (n > 15 || (n === 15 && v >= 3.4)) cast.fson = { ...two, person: 'nainSon', x: 216, dir: n === 15 ? 1 : 1, hand: [8, -13], smile: true };
      cast.fwidow = { ...two, person: 'nainWidow', x: n === 12 ? Math.round(bx + 50) : n <= 14 ? 240 - 10 * (n === 13 ? 0 : 1) + (n === 14 ? -4 : 0) : 238, dir: n === 13 || n === 12 ? 1 : -1, look: n <= 13 && v < 2.4 ? 'down' : 'ahead', hand: n <= 13 ? [4, -19] : n === 14 ? [4, -16] : [8, -14], smile: n >= 15 };
      if (n >= 14) cast.fwidow.x = n === 14 ? 258 : 240; if (n === 13) cast.fwidow.x = 236; if (n >= 15) cast.fjesus.x = 268; if (n === 14) cast.fjesus.x = 238; if (n === 13) cast.fjesus.x = 266;
      D.drawCrowd(f, s, A.mem, 'mourners', 12, (i) => { const x = Math.round((n === 12 ? bx - 52 : 134) - i * 7); return x < 62 ? null : { x, y: row(x) + (i % 3) * 5 - 5, scale: 1.4, dir: n === 17 && v > 1.4 ? -1 : 1, look: n >= 15 ? (i % 2 ? 'up' : 'ahead') : 'down', hand: n === 12 && i % 3 === 0 ? [4, -20] : n === 16 && i % 2 ? [6, -21] : null }; }, { dur: 1.2 });
      f.light(bx + 10, by - 10, 80, 0.3 + sun * 0.7, 1);
    }
    f.light(jx, row(jx) - 22, 60, 0.6, 1);
    D.drawCast(f, s, A.mem, cast, { fjesus: 430, fpeter: 450, fandrew: 462, fjames: 470, fjohn: 474, fson: 206, fwidow: 150 }, { feet: (x) => row(x) + 3, fade: 0.7, walk: () => ({ pace: 26, max: 4 }) });
    A.rain = 1 - s.track('dry', n >= 14 ? 1 : 0, 3); A.sunray = sun;
  }

  // ---------------------------------------------------------------- the barred window
  function paintBars(k) { const L = k.layer(480, 270), C = [0xb4c0d8, 0x7c8cb0, 0x54648c, 0x3a466c, 0x283250, 0x1a2138]; fill(L, 0, 0, 480, 270, (x, y) => { const edge = 400 + (y - 60) * 0.12 + (vnoise(y / 8, 1, 8301) - 0.5) * 5; if (y > 218) return pick(C, 2 + (y - 218) / 30 + (vnoise(x / 10, y / 3, 8302) - 0.5) * 1.8, x, y); if (x > edge) return null; if (Math.abs(x - 210) < 27 && y > 150 && y < 184) return D.mod(x - 183, 11) < 3 ? 0x1a2138 : null; if (Math.abs(x - 210) < 34 && y > 143 && y < 191) return pick(C, 1.4 + (y < 150 ? 1 : 0), x, y); return pick(C, 2.4 + stone(x, y, 24, 50, 8303) * 1.1 + (x > edge - 3 ? -1.6 : 0) + clamp((120 - y) / 90, 0, 1), x, y); }); return L; }
  function bars(f, s, A, t, v, n) {
    const P = f.at(1), two = { scale: 2 }, B = f.at(0.999); f.camera(0); D.overcast(f); D.drawStars(f, t, A.stars, 1); D.moon(f, 442, 70, 0.35, 11); f.layer(A.flax.far, 0.05, { x: 60, y: 126, tint: [0.7, 0.76, 1] });
    for (let y = 150; y < 185; y++) for (let x = 183; x < 238; x++) P.glow(x, y, [0.5 - (y - 150) / 110, 0.3 - (y - 150) / 180, 0.2], 1);
    D.person(D.scaled(D.shapes({ put(x, y, c) { if (y < 184 && y > 150 && x > 183 && x < 238) B.put(x, y, c); }, glow() {}, shadow() {}, as: () => ({ ...B }) }), 206, 212, 2), 206, 212, { who: 'baptist', dir: 1, hand: n === 19 ? [9, -20] : [7, -18], look: 'ahead', blink: t % 4 < 0.1 });
    f.light(210, 172, 70, 0.9, 1); f.layer(A.bars, 1);
    if (n === 19) { P.rect(226, 170, 14, 3, 0xc48c68); P.rect(238, 168, 4, 4, 0xe0a880); }
    const go = n === 19 && v > 3.4; D.drawCast(f, s, A.mem, { bdA: { ...two, person: 'nainDiscA', x: go ? 400 : 264, y: 238, dir: go ? 1 : -1, hand: n === 18 ? [8, -16 - (Math.sin(v * 2) > 0 ? 2 : 0)] : null }, bdB: { ...two, person: 'nainDiscB', x: go ? 436 : 304, y: 244, dir: go ? 1 : -1, look: 'ahead', hand: n === 18 && v > 2 ? [7, -13] : null } }, { bdA: 264, bdB: 304 }, { walk: () => ({ pace: 34, max: 5 }) });
    f.light(268, 214, 70, 0.6, 1);
  }

  // ---------------------------------------------------------------- the arch of red rock
  const SPANX = 250, inArch = (x, y) => { const w = 150 + 10 * Math.sin(y / 21), top = 92 + 6 * Math.sin(x / 33) + (vnoise(x / 17, y / 17, 8401) - 0.5) * 10; return y < 208 && (y > 190 ? Math.abs(x - SPANX) < w + (y - 190) * 0.5 : Math.hypot((x - SPANX) / w, (y - 190) / (190 - top)) < 1); };
  function paintRock(k) {
    const L = k.layer(480, 270), sand = k.layer(560, 90), mesa = k.layer(560, 100), R = [0xffd8a0, 0xf4a470, 0xd07854, 0xa05048, 0x703844, 0x482640, 0x2e1a34];
    fill(L, 0, 0, 480, 270, (x, y) => { if (y >= 208) { const p = (y - 208) / 62, lit = Math.abs(x - SPANX) < 150 + p * 70; return pick(R, (lit ? 1.3 : 4) + p * 1.4 + (vnoise(x / 24, y / 5, 8402) - 0.5) * 1.6 + (h2(x, y) > 0.98 ? -1.2 : 0), x, y); } if (inArch(x, y)) return null; const e = inArch(x + (x < SPANX ? 6 : -6), y + 5) || inArch(x, y + 7), q = y + 10 * Math.sin(x / 40) + x * 0.06; return pick(R, 4.2 + (vnoise(x / 30, q / 9, 8403) - 0.5) * 1.5 + (D.mod(q, 19) < 2 ? 0.8 : D.mod(q, 19) < 4 ? -0.6 : 0) - (e ? 2.4 : 0), x, y); });
    D.paintLand(sand, { top: 170, line: (x) => 178 + 4 * Math.sin(x / 60), bottom: 260, seed: 8404, cols: [0xfff0c8, 0xf8d8a4, 0xe8b884, 0xd0986c], marks: [['ripple', 5, [0xfff8dc, 0xdcb084, 0xc09070]]] });
    fill(mesa, 0, 0, 560, 100, (x, y) => { const h = Math.min(46, 78 - 60 * clamp((60 - Math.abs(x - 170)) / 8, 0, 1), 78 - 44 * clamp((34 - Math.abs(x - 392)) / 6, 0, 1)) + (vnoise(x / 6, 1, 8405) - 0.5) * 5, t0 = Math.abs(x - 170) < 60 ? 30 : Math.abs(x - 392) < 34 ? 44 : 78, y0 = t0 + (vnoise(x / 7, 2, 8405) - 0.5) * 6; if (y < y0) return null; return pick([0xf8d0b0, 0xe0a48c, 0xb87c7c, 0x906074], 1 + (vnoise(x / 6, y / 30, 8406) - 0.5) * 2 + (y - y0 < 3 ? -0.7 : 0) + (D.mod(y, 13) < 2 ? 0.6 : 0), x, y); });
    return { L, sand, mesa, reed: D.paintPlant(k, 'papyrus', 8407, 0.9) };
  }
  function arch(f, s, A, t, v, n) {
    const R = A.arch, P = f.at(1), two = { scale: 2 }, cast = {}, Q = f.at(0.5);
    f.camera(0); if (n === 24) D.overcast(f); else D.shine(f, 330, 112, { r: 10, halo: 130 }); f.layer(R.mesa, 0.05, { x: -40, y: 100 }); f.layer(R.sand, 0.5, { x: -40, y: 170 });
    // what they went out to see
    const seen = (key, on, draw) => { const k = s.track(key, on ? 1 : 0, 0.9); if (k > 0.02) draw(f.at(0.5, { reveal: k }), k); };
    seen('reed', n === 24, () => { const g = Math.sin(t * 3) * 6 + 8; for (const [x0, h] of [[262, 66], [274, 50], [252, 44]]) { for (let j = 0; j < h; j++) { const u = j / h; Q.rect(x0 + g * u * u, 202 - j, 2, 1, u > 0.5 ? 0xa4b068 : 0x74844c); } for (let j = 0; j < 14; j++) Q.rect(x0 + g + (j / 14) * g * 0.5 - 1, 202 - h - j, 4 - Math.abs(j - 6) / 4, 1, j % 3 ? 0xc89468 : 0x94644c); } });
    seen('soft', n === 25, (S) => { D.person(D.scaled(S, 268, 204, 2), 268, 204, { who: 'nainPrince', turban: AU, dir: -1, hand: [6, -15], smile: true }); for (let i = 0; i < 16; i++) S.rect(272 + i, 198 + Math.round(Math.sin(i / 3 + t * 2)), 2, 6 - i / 4, 0xc85c98); const g = clamp((v - 1) / 1.4, 0, 1); if (g > 0) { for (let c = 0; c < 5; c++) { const x = 306 + c * 16; S.rect(x, 204 - 50 * g, 6, 50 * g, c % 2 ? 0xffe8c4 : 0xf4d0a8); } S.rect(302, 200 - 50 * g, 80, 6, 0xf4d070); S.rect(300, 196 - 50 * g, 84, 4, 0xe8a888); } });
    seen('prophet', n >= 26 && n <= 28, (S, k) => { const near = n === 26 ? clamp(v / 5, 0, 1) * 12 : 12, x = Math.round(256 + near); D.person(D.scaled(S, x, 204, 2), x, 204, { who: 'baptist', dir: 1, hold: 'staff', hand: n === 27 ? [9, -18] : null, pose: n === 26 && v < 5 ? 'walk' : 'stand', frame: t * 3 }); f.light(x, 182, 90, k * (n === 28 ? 1.1 : 0.7), 0.5); if (n === 27) for (let y = 190; y < 208; y++) { const p = (y - 178) / 40, m = 330 - (y - 178) * 0.4, w = clamp((v - 0.8) / 3, 0, 1); if ((208 - y) / 18 < w) Q.rect(m - p * 16, y, p * 32, 1, 0xfff4cc); } });
    if (n === 28) { const S = f.at(0.5, { reveal: clamp((v - 2) / 1.4, 0, 1) }); D.person(D.scaled(S, 304, 206, 1), 304, 206, { who: 'son', dir: -1, look: 'up' }); if (v > 2) f.light(304, 190, 60, clamp((v - 2) / 1.4, 0, 1) * 1.3, 0.5); }
    if (n === 29) { for (let i = 0; i < 7; i++) { const x = 190 + i * 24; D.person(D.scaled(Q, x, 203 + (i % 2) * 2, 1), x, 203 + (i % 2) * 2, { who: D.FOLK[i * 2], figure: 'crowd', dir: i % 2 ? 1 : -1, look: 'up', hand: [6, -20] }); } f.light(262, 190, 130, 0.7, 0.5); }
    f.layer(R.L, 1); f.light(SPANX, 220, 170, 0.4, 1);
    cast.rjesus = { ...two, person: 'jesus', x: 118, y: 240, dir: 1, hand: n === 21 ? [9, v % 2.6 > 1 ? -13 : -18] : n === 22 ? [8, -16] : n >= 24 && n <= 28 ? [9, -18] : n === 20 ? null : [7, -14] };
    f.light(118, 212, 80, 0.75, 1);
    if (n >= 20 && n <= 23) [['nainDiscA', 176, 238], ['nainDiscB', 206, 244]].forEach(([key, x, y], i) => { const off = n === 23 && v > 2.4; cast[`r${key}`] = { ...two, person: key, x: n === 20 && v < 0.3 ? 300 + i * 30 : off ? x + 170 : x, y, dir: off ? 1 : -1, hand: n === 20 && !i && v > 3 ? [8, -15] : n === 22 && v > 2.6 ? [4, -20] : null }; });
    if (n >= 21 && n <= 23) [['sit', 'plainPoor', 270], ['kneel', 'plainWeeper', 312], ['sit', 'gideon', 352]].forEach(([pose, who, x], i) => { const w = n > 21 || v > 1 + i * 1.7; cast[`ill${i}`] = { ...two, person: who, x: x - 10, y: 248 - (i % 2) * 8, dir: -1, pose: w ? 'stand' : pose, smile: w, look: w ? 'up' : 'down', hand: w ? (i === 1 ? [8, -21] : [7, -18]) : i === 1 ? [4, -20] : null }; if (n === 21) f.light(x - 10, 216, 50, w ? 0.7 : 0, 1); });
    if (n >= 24) D.drawCrowd(f, s, A.mem, 'listeners', 13, (i) => { const x = [60, 82, 38, 160, 184, 330, 352, 376, 398, 420, 300, 442, 210][i], y = [252, 258, 246, 256, 262, 252, 260, 250, 258, 252, 262, 260, 258][i]; return { x, y, scale: 2, dir: x < 130 ? 1 : x < 250 ? 1 : -1, pose: 'sit', look: 'ahead', hand: n === 29 && i % 2 ? [6, -18] : null }; }, {});
    if (n === 30) [0, 1].forEach((i) => { cast[`rph${i}`] = { ...two, person: i ? 'newwinePhariseeB' : 'newwinePhariseeA', turban: WHITE, x: v < 2 ? 256 + i * 34 : 372 + i * 40, y: 238 + i * 6, dir: v < 2 ? -1 : 1, hand: v < 2 ? [8, -19] : null, look: v < 2 ? 'ahead' : 'up' }; });
    D.drawCast(f, s, A.mem, cast, { rjesus: 118, rnainDiscA: 300, rnainDiscB: 330, ill0: 260, ill1: 302, ill2: 342, rph0: 256, rph1: 290 }, { fade: 0.6, walk: () => ({ pace: 44, max: 3 }) });
  }

  // ---------------------------------------------------------------- the dyers' street
  const DYE = [[0xff9070, 0xe84c44, 0xb03040, 0x742438], [0xffe890, 0xf8c040, 0xcc8c30, 0x8c5c34], [0x9cc4f4, 0x5088d8, 0x3458a4, 0x243c74], [0xf4a8d0, 0xd05c9c, 0x943c78, 0x602a58], [0xb4e4b4, 0x64b08c, 0x3c7c70, 0x2c5454]];
  const CLOTHS = [[18, 58, 142, 0], [84, 46, 124, 1], [142, 62, 150, 2], [212, 44, 112, 3], [264, 54, 136, 1], [326, 50, 126, 0], [384, 60, 148, 4], [452, 44, 118, 2]];
  function paintDyers(k) {
    const L = k.layer(480, 270), W = [0xffffff, 0xfcf0dc, 0xe4ccbc, 0xbca4a8, 0x907c90, 0x64586f];
    fill(L, 0, 0, 480, 270, (x, y) => {
      if (y > 206) { const p = (y - 206) / 64, r = Math.floor(Math.sqrt(p) * 6), w = 24 + r * 10, xx = x + (x - 240) * -p * 0.3 + (r % 2) * w / 2; const stain = [[92, 236, 0], [330, 246, 2], [214, 228, 1], [420, 232, 3]].find(([a, b]) => Math.hypot((x - a) / 30, (y - b) / 7) + (vnoise(x / 7, y / 4, 8501) - 0.5) * 0.7 < 0.8); if (stain) return pick(DYE[stain[2]], 1 + (h2(x, y) - 0.5), x, y); return pick(W, 0.8 + (h2(Math.floor(xx / w), r + 8502) - 0.5) + (D.mod(xx, w) < 1.2 || Math.sqrt(p) * 6 - r < 0.08 ? 1.1 : 0), x, y); }
      const top = x < 130 ? 34 : x < 300 ? 62 : 26; if (y < top) return null; const edge = (Math.abs(x - 130) < 2 || Math.abs(x - 300) < 2) && y > 34;
      for (const [cx, w, dt] of [[64, 13, 152], [214, 15, 148], [398, 13, 154]]) { const dx = Math.abs(x - cx), d = y < dt + 12 ? Math.hypot(dx / w, (y - dt - 12) / 12) : dx / w; if (d < 1) return pick([0x5c5070, 0x443a58, 0x302840], (y - dt) / 36, x, y); if (d < 1.2) return W[0]; }
      return pick(W, 1 + (x < 130 ? 0.7 : x < 300 ? 0 : 1) + (edge ? 1.6 : 0) + (vnoise(x / 24, y / 18, 8503) - 0.5) + (y < top + 3 ? -1 : 0) + (y > 196 ? 0.8 : 0), x, y);
    });
    const vat = DYE.slice(0, 4).map((c, i) => { const V = k.layer(44, 26); fill(V, 0, 0, 44, 26, (x, y) => { const d = Math.hypot((x - 22) / 21, (y - 7) / 6.4); if (d < 1) return d > 0.82 ? 0xe4ccbc : pick(c, 0.8 + (x - 22) / 26, x, y); if (y > 7 && Math.abs(x - 22) < 21 - Math.max(0, y - 19) * 0.8) return pick([0xe4ccbc, 0xbca4a8, 0x907c90, 0x64586f], (x - 4) / 15 + (h2(x, y) - 0.5) * 0.5, x, y); return null; }); return V; });
    return { L, vat };
  }
  function dyers(f, s, A, t, v, n) {
    const S = A.dyers, P = f.at(1), cast = {}, two = { scale: 2 };
    f.camera(0); D.shine(f, 214, 26, { r: 9, halo: 110 }); f.layer(S.L, 1);
    [[92, 222, 0], [214, 216, 1], [330, 224, 2], [430, 218, 3]].forEach(([x, y, i]) => D.place(f, S.vat[i], x, y));
    // the cloths: each hangs from a line across the street and fills with wind
    for (let x = 0; x < 480; x++) P.put(x, 68 + 9 * Math.sin((x / 480) * Math.PI * 2) ** 2, 0x64586f);
    CLOTHS.forEach(([x0, w, long, c], q) => { const len = long * 0.76; const wind = 0.6 + 0.4 * Math.sin(t * 0.7 + q); for (let y = 0; y < len; y++) { const u = y / len, sw = Math.sin(t * 1.6 - u * 4 + q * 1.3) * 9 * u * wind, wide = w / 2 + Math.sin(t * 1.3 - u * 5 + q) * 2 * u; for (let x = -wide; x <= wide; x++) { const fold = Math.sin(x / 5 + u * 3 - t * 1.4 + q); P.rect(Math.round(x0 + x + sw), Math.round(70 + 7 * Math.sin((x0 / 480) * 6.283) ** 2 + y + Math.sin(x / 9 + t * 1.6 + q) * 2.4 * u), 1, 2, DYE[c][clamp(Math.floor(1.3 + fold * 0.9 + u * 0.5 + (y > len - 4 ? 0.9 : 0) + bayer(Math.round(x0 + x + sw), y) * 0.7), 0, 3)]); } } });
    const KIDS = [['son', 176, 1], ['daughter', 204, 1], ['samuel', 296, -1], ['daughter2', 322, -1], ['son2', 270, 1]].map(([w, x, d]) => [D.PEOPLE[w] ? w : 'son', x, d]);
    if (n <= 32 || n === 35) {
      const pipe = n === 32 && v < 3, mourn = n === 32 && v >= 3;
      KIDS.forEach(([who, x, dir], i) => { const mine = i < 2, hop = n === 35 ? Math.abs(Math.sin(t * 3 + i)) * 5 : pipe && mine ? Math.abs(Math.sin(t * 4 + i)) * 3 : 0; D.person(D.scaled(P, x, Math.round(244 + (i % 2) * 6 - hop), 1.4), x, Math.round(244 + (i % 2) * 6 - hop), { who, figure: 'crowd', dir: n === 32 && !mine ? -dir : n === 35 ? (Math.sin(t + i) > 0 ? 1 : -1) : dir, pose: n === 32 && !mine ? 'sit' : 'stand', look: mourn && mine ? 'down' : 'ahead', smile: n === 35, hand: pipe && mine ? [6, -18] : mourn && mine ? [4, -20] : n === 31 ? [6, -14 - (Math.sin(v * 3 + i) > 0 ? 4 : 0)] : n === 35 ? [6, -20] : null, blink: (t + i) % 4 < 0.1 }); if (pipe && mine) { P.line(x + 8, 244 + (i % 2) * 6 - hop - 26, x + 18, 244 + (i % 2) * 6 - hop - 20, 0xc89468, 2); for (let q = 0; q < 2; q++) { const u = D.mod(t * 0.7 + q / 2 + i * 0.3, 1), nx = x + 22 + u * 26, ny = 216 - u * 26 + Math.sin(u * 8) * 3; P.rect(nx, ny, 2, 2, 0xffffff); P.rect(nx + 2, ny - 5, 1, 6, 0xffffff); } } });
      f.light(190, 226, 70, 0.3, 1);
    }
    if (n === 31 || n === 35) cast.jsay = { ...two, person: 'jesus', x: n === 31 ? 126 : 126, y: 240, dir: 1, hand: n === 31 ? [8, -14] : null, smile: n === 35 };
    if (n === 33) { cast.djohn = { ...two, person: 'baptist', x: v < 0.3 ? 60 : 196, y: 242, dir: 1, look: 'ahead', hold: 'staff' }; f.light(190, 210, 60, 0.5, 1); }
    if (n === 34) { cast.dfeast = { ...two, person: 'jesus', x: 176, y: 242, dir: 1, pose: 'sit', smile: true, held: (Q, x, y) => { Q.rect(x - 3, y - 6, 6, 6, 0xd8a468); Q.rect(x - 1, y, 2, 3, 0x9c6844); } }; cast.dpub = { ...two, person: 'voicePublican', x: 244, y: 242, dir: -1, pose: 'sit', smile: true, hand: [7, -14] }; P.rect(192, 224, 36, 4, 0xd8a468); P.rect(196, 228, 3, 14, 0x8c5c44); P.rect(221, 228, 3, 14, 0x8c5c44); P.ellipse(210, 222, 7, 2, 0xf4c880); }
    if (n === 33 || n === 34) ['newwinePhariseeA', 'newwinePhariseeB'].forEach((who, i) => { cast[`dp${i}`] = { ...two, person: who, turban: WHITE, x: 330 + i * 34, y: 244 + i * 5, dir: -1, hand: v > 1.6 + i ? [9, -18] : [4, -14] }; });
    if (n === 35) f.light(250, 220, 170, 0.5, 1);
    D.drawCast(f, s, A.mem, cast, { jsay: 126, djohn: 60, dfeast: 176, dpub: 244, dp0: 330, dp1: 364 }, { fade: 0.7, walk: () => ({ pace: 32, max: 5 }) });
  }

  D.scene({
    id: 'nain',
    textArea: 'top',
    verses: {
      '7:1': 'Jesus comes up an avenue of golden poplars toward Capernaum, and a white synagogue stands small at the end of it.',
      '7:2': 'Night in a room hung with gauze. A servant lies sick, and a Roman captain kneels beside him.',
      '7:3': 'Two elders hurry down the avenue to Jesus.',
      '7:4': 'They plead with him, both hands going.',
      '7:5': 'One points back to the synagogue shining at the end of the road: he built it.',
      '7:6': 'They set out together; but two friends come running from the house to stop him.',
      '7:7': 'Far off the captain stands with his head down. Only say a word.',
      '7:8': 'He points, and a soldier goes; he beckons, and a soldier comes.',
      '7:9': 'Jesus stops, amazed, and turns round to the people behind him.',
      '7:10': 'Morning in the room. The servant sits up, and gets to his feet, as the friends come in.',
      '7:11': 'Rain over a slope of blue flax. Jesus and a crowd come up the path toward the gate of Nain.',
      '7:12': 'Down from the gate comes another crowd, with a dead man on a bier, and his mother in front.',
      '7:13': 'The two meet. He sees her, and holds out his hand to her.',
      '7:14': 'He touches the bier, and the bearers stop. He lifts his hand and speaks.',
      '7:15': 'The clouds break. The young man sits up, and talks; and his mother has him back.',
      '7:16': 'On both sides hands go up, and faces to the sky.',
      '7:17': 'People run off with the news, some up to the town and some down the hill.',
      '7:18': 'Blue dusk at the foot of a black wall. Two men talk low at a barred window, with John’s face behind it.',
      '7:19': 'He puts a hand out between the bars and sends them; and they go.',
      '7:20': 'Under a great arch of red rock the two of them find Jesus, and ask John’s question.',
      '7:21': 'He says nothing yet. He goes on healing, one, and another, and another.',
      '7:22': 'He opens his hand toward them all: tell him this.',
      '7:23': 'The two men go off with it, quickly.',
      '7:24': 'He points out through the arch. A reed bends and bends in the wind.',
      '7:25': 'A man in rose-coloured silk, and a palace rising behind him.',
      '7:26': 'John himself, with his staff, comes over the sand.',
      '7:27': 'He points ahead, and a road opens in front of him.',
      '7:28': 'Next to the prophet stands a child, and the light on the child is greater.',
      '7:29': 'Out in the sun, the people who were baptized lift their hands.',
      '7:30': 'Two Pharisees wave it away, and turn their backs.',
      '7:31': 'The dyers’ street, long wet cloths blowing across the sky, and children calling to each other under them.',
      '7:32': 'Two of them play a pipe and dance, and then play at mourning; the others only sit with their backs turned.',
      '7:33': 'John goes by, eating nothing, and two men point at him.',
      '7:34': 'Jesus sits down to eat with a tax collector, and they point at him too.',
      '7:35': 'All the children dance together, while the colours blow.',
    },
    setup(k) {
      const grey = k.layer(900, 80); D.paintCloud(grey, 'cumulus', 8601, [0xe4e8ec, 0xb8c0cc, 0x8c98ac, 0x68748c], 0.75);
      return { mem: {}, grey, avenue: paintAvenue(k), gauze: paintGauze(k), flax: paintFlax(k), bars: paintBars(k), arch: paintRock(k), dyers: paintDyers(k), stars: D.makeStars(150, 520, 160) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { avenue: 160, gauze: 150, flax: 170, bars: 190, arch: 172, dyers: 100 }[where], n === 15 ? 3 : 2);
      f.haze = 0.09; f.wash = 0.45;
      ({ avenue, gauze, flax, bars, arch, dyers })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, n = A.n;
      if (A.where === 'avenue') for (let i = 0; i < 40; i++) { const u = D.mod(h2(i, 8611) + t * (0.05 + h2(i, 8612) * 0.04), 1), x = h2(i, 8613) * 500 + Math.sin(t * 1.2 + i * 2) * 14 - u * 30, y = 40 + u * 215, w = Math.sin(t * 5 + i) > 0 ? 3 : 1; for (let j = 0; j < w; j++) f.blend(x + j, y, i % 3 ? 0xfcd850 : 0xfff4a0, 0.95); f.blend(x, y + 1, 0xe8ac38, 0.9); }
      if (A.where === 'flax') {
        if (A.rain > 0.05) for (let i = 0; i < 190 * A.rain; i++) { const x = D.mod(h2(i, 8621) * 540 - t * 60, 510) - 15, y = D.mod(h2(i, 8622) * 290 + t * 320, 290) - 10; for (let j = 0; j < 6; j++) f.blend(x - j * 0.2, y - j, 0xdce4f0, 0.26); }
        if (A.sunray > 0.05) D.shaft(f, t, 214, 226, A.sunray * 0.7, { spread: 70, lean: 90, color: 0xfff4c8 });
      }
      if (A.where === 'gauze' && n === 10) D.shaft(f, t, 230, 244, 0.5, { spread: 44, lean: 160, color: 0xfff0c8 });
      if (A.where === 'arch' && n === 24) for (let i = 0; i < 40; i++) { const u = D.mod(h2(i, 8631) + t * 0.7, 1); const x = 110 + u * 290, y = 150 + h2(i, 8632) * 60; if (inArch(x, y)) for (let j = 0; j < 7; j++) f.blend(x + j, y, 0xf4e0b8, 0.5); }
    },
  });
})(globalThis.Diorama);
