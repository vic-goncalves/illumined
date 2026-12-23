// Luke 3. Marble rulers as tall as the sky, and nobody heard anything there. White salt under rose mountains that bow down while one
// small man cries out. The Jordan under its trees, a green tunnel seen from the water. A shaft in the rock with a man at the bottom.
// Then one pillar of rock, sixteen ledges high: the camera climbs it from Jesus by the river to Adam under the first tree.
// Its own: the ladder of fathers, one name lit after another.
(function (D) {
  'use strict';
  const { h2, vnoise, bayer, clamp, lerp } = D;
  const { pick, fill, stone, gilt } = D.luke;
  const num = (ref) => Number(ref.split(':')[1]);
  const placeOf = (n) => (n === 1 ? 'rulers' : n <= 6 ? 'waste' : n <= 18 || n === 21 || n === 22 ? 'river' : n <= 20 ? 'shaft' : 'fathers');
  const folk = (key, from, cloth) => { D.PEOPLE[key] = { ...D.PEOPLE[from], cloth }; };
  folk('voiceHerod', 'haran', [0xf4c860, 0xc08838, 0x7c5030]); folk('voiceGuard', 'lot', [0xdc6450, 0xb03c38, 0x742830]); folk('voicePublican', 'laban', [0x74a89c, 0x4c7c74, 0x345550]);
  folk('voicePharisee', 'eli', [0x7c74b0, 0x544c88, 0x383460]); folk('voicePoor', 'jabal', [0xb09c84, 0x84705c, 0x5c4c44]);
  const WHITE = [0xffffff, 0xd8d0c4], STEEL = [0xe4e8f0, 0x8c98b0];

  const SKIES = {
    empire: { cols: [0x1c1838, 0x3c2850, 0x6c3c60, 0xa85c68, 0xe08c70], amb: [0.6, 0.5, 0.64] },
    rose: { cols: [0x5878a8, 0x98a0c0, 0xd8b0b4, 0xf8ccb0, 0xffe8c4], amb: [1, 0.92, 0.92] },
    clear: { cols: [0x3c80b8, 0x74acd0, 0xacd0dc, 0xe4e8dc, 0xfff8e4], amb: [1.06, 1.02, 0.98] },
    shine: { cols: [0x78a4c0, 0xb4c8c8, 0xf0dcb0, 0xfff0bc, 0xfffce4], amb: [1.08, 1, 0.88] },
    green: { cols: [0x8cb87c, 0xb4d08c, 0xd8e49c, 0xf4f0b4, 0xfffcd8], amb: [0.92, 0.96, 0.82] },
    stern: { cols: [0x3c5c50, 0x5c7c60, 0x84986c, 0xb4b47c, 0xdcd098], amb: [0.62, 0.68, 0.64] },
    ember: { cols: [0x4c2c38, 0x843c38, 0xc8603c, 0xf49848, 0xffd078], amb: [0.7, 0.52, 0.46] },
    open: { cols: [0x98c4a8, 0xbcd8a0, 0xe0e8a4, 0xf4f0b0, 0xfcf8c8], amb: [1.04, 1.02, 0.9] },
    shaft: { cols: [0x5c7c9c, 0x84a0b4, 0xacbcc0, 0xc8d0cc, 0xe0e0d4], amb: [0.42, 0.42, 0.56] },
    gen0: { cols: [0x0c1838, 0x183058, 0x2c5074, 0x50788c, 0x84a4a0], amb: [0.5, 0.56, 0.74] },
    gen1: { cols: [0x080c28, 0x101c48, 0x1c3464, 0x305080, 0x4c7094], amb: [0.44, 0.48, 0.74] },
    gen2: { cols: [0x180c30, 0x301c50, 0x583468, 0x905878, 0xc88484], amb: [0.6, 0.5, 0.7] },
    gen3: { cols: [0x3c4c88, 0x7c78a4, 0xc4a0a8, 0xf4c89c, 0xffe8b0], amb: [0.9, 0.82, 0.8] },
    gen4: { cols: [0xfff4cc, 0xfce8b0, 0xf4dca0, 0xe8dca8, 0xd4dcb0], amb: [0.98, 0.94, 0.82] },
  };
  const skyOf = (n) => (n === 1 ? 'empire' : n <= 3 ? 'rose' : n <= 5 ? 'clear' : n === 6 ? 'shine' : n === 7 || n === 9 ? 'stern' : n <= 15 || n === 18 ? 'green' : n <= 17 ? (n === 16 ? 'green' : 'ember') : n <= 20 ? 'shaft' : n === 21 ? 'open' : n === 22 ? 'open'
    : n <= 26 ? 'gen0' : n <= 31 ? 'gen1' : n <= 35 ? 'gen2' : n <= 37 ? 'gen3' : 'gen4');

  // ---------------------------------------------------------------- the rulers
  // a person cut in marble: only light and shade are left of the colours
  const carve = (Q, cols) => { const S = D.shapes({ put(x, y, c) { const [r, g, b] = D.rgb(typeof c === 'function' ? 0x888888 : c); Q.put(x, y, pick(cols, (1 - (r * 0.35 + g * 0.5 + b * 0.15)) * 5 - 0.3 + (vnoise(x / 5, y / 9, 71) - 0.5) * 1.1, x, y)); }, glow() {}, shadow() {}, as: () => S }); return S; };
  const STATUES = [[96, 5, 'haran', 236, [10, -21]], [206, 3.5, 'lot', 216, null], [282, 2.8, 'laban', 206, [8, -13]], [340, 2.2, 'jacob', 198, null], [386, 1.8, 'terah', 193, [7, -13]]];
  function paintRulers(k) {
    const L = k.layer(480, 270), M = [0xfff4e4, 0xe8ccc4, 0xb898a4, 0x846c88, 0x584a6c, 0x382f50];
    fill(L, 0, 0, 480, 270, (x, y) => { const e = 190 + clamp((60 - y) / 300, 0, 1); if (y < e) return null; const p = (y - 188) / 82, r = Math.floor(Math.sqrt(p) * 6), u = (x - 430) / (0.15 + p); return pick(M, 2.6 + (h2(Math.floor(u / 34 + (r % 2) / 2), r) - 0.5) * 1.1 + (D.mod(u / 34 + (r % 2) / 2, 1) < 0.03 || Math.sqrt(p) * 6 - r < 0.09 ? 0.9 : 0) + p * 0.8, x, y); });
    for (const [x, z, who, foot, hand] of STATUES.slice().reverse()) {
      const w = z * 8.5, h = z * 5.4;
      fill(L, x - w, foot - h, x + w, foot + z * 2, (px, py) => { const d = py - foot + h, lip = d < z || d > h - z * 0.2; if (!lip && Math.abs(px - x) > w - z * 1.1) return null; return pick(M, (px > x + w * 0.45 ? 3 : 1.4) + (d < 1.2 ? -1.6 : d < z ? 0 : d < z * 1.5 ? 1.6 : 0) + stone(px, py, 6 + z * 1.6, 16 + z * 3, 72) * 0.5, px, py); });
      D.person(D.scaled(carve(L, M), x, Math.round(foot - h), z), x, Math.round(foot - h), { who, dir: 1, hand, look: 'ahead', turban: [0xffffff, 0xc0c0c0] });
    }
    return L;
  }
  function rulers(f, s, A, t, v) {
    const P = f.at(1);
    f.camera(0); D.overcast(f); D.drift(f, t, A.bars, 0.05, 1.4, { x: -60, y: 60 });
    D.flock(P, t, 6, 70, 0x3c2444);
    f.layer(A.rulers, 1);
    for (const [i, x, y, z] of [[0, 160, 242, 7], [1, 246, 218, 5], [2, 312, 208, 4], [3, 24, 246, 7]]) { P.rect(x - 1, y - z * 4, 2, z * 4, 0x3c2838); P.rect(x - z / 2, y - z * 4, z, 2, 0xc88850); D.fire(P, t + i, x, y - z * 4, z * 0.5, z * 2, clamp(v - i * 0.6, 0, 1)); f.light(x, y - z * 5, z * 16, clamp(v - i * 0.6, 0, 1) * (0.9 + 0.07 * Math.sin(t * 8 + i)), 1); }
    D.drawCrowd(f, s, A.mem, 'bowing', 9, (i) => ({ x: [146, 182, 196, 236, 262, 300, 322, 360, 430][i], y: [256, 250, 262, 236, 230, 224, 218, 214, 226][i], dir: -1, pose: v > 1.5 + i * 0.3 && i !== 8 ? 'kneel' : 'stand', look: 'down', scale: 1 }), {});
  }

  // ---------------------------------------------------------------- the salt flat, and mountains that bow
  function paintWaste(k) {
    const a = k.layer(560, 200), b = k.layer(560, 170), sea = k.layer(560, 30), land = k.layer(560, 100), rock = k.layer(170, 70);
    D.paintRange(a, { ridge: (x) => D.ridge(4001, 96, 46, 74, 0.7)(x) - 48 * Math.exp(-(Math.abs((x - 380) / 60) ** 1.3)) - 30 * Math.exp(-(Math.abs((x - 170) / 50) ** 1.3)), cols: [0xf8d0c8, 0xdca4ac, 0xb47c98, 0x8c6088], foot: 0xf8dccc, grain: 20, seed: 4001, light: -1 });
    D.paintRange(b, { ridge: (x) => D.ridge(4002, 74, 40, 100, 0.6)(x) - 26 * Math.exp(-(((x - 60) / 60) ** 2)) - 30 * Math.exp(-(((x - 500) / 70) ** 2)) + 34 * Math.exp(-(((x - 280) / 60) ** 2)), cols: [0xf8b898, 0xd8846c, 0xa85860, 0x743f58], foot: 0xf4c4a4, grain: 24, seed: 4002, strata: 12, light: -1 });
    fill(sea, 0, 6, 560, 30, (x, y) => pick([0xf4fcf4, 0xa8dcd8, 0x6cbcc4, 0x4c9cb0], 1.4 + (y - 6) / 16 + (vnoise(x / 26, y / 1.3, 4003) - 0.5) * 2.4, x, y));
    D.paintLand(land, { top: 178, line: (x) => 184 + Math.sin(x / 60), bottom: 278, seed: 4004, cols: (x, y) => (vnoise(x / 50, y / 8, 4005) > 0.66 ? [0xfcf0dc, 0xecd4c0, 0xd0b0ac, 0xa88c98] : [0xffffff, 0xfcf0ec, 0xe4d0d4, 0xc0a8b8]), marks: [['crack', 9, [0xffffff, 0xd4bcc4, 0xb498a8]], ['stone', 1, [0xffffff, 0xd8c8d0, 0x9c84a0]]] });
    fill(rock, 0, 0, 170, 70, (x, y) => { const top = 16 + 6 * Math.sin(x / 15) + 40 * clamp((x - 112) / 44, 0, 1) ** 1.5 + (vnoise(x / 5, 2, 4006) - 0.5) * 4; if (y < top) return null; const d = y - top; return pick([0xffdcbc, 0xe09c84, 0xb06c6c, 0x7c4c60, 0x543850], (d < 2 ? 0 : 1.2 + d / 26) + (vnoise(x / 12, (y + x * 0.3) / 4, 4007) - 0.5) * 1.8, x, y); });
    return { a, b, sea, land, rock };
  }
  function waste(f, s, A, t, v, n) {
    const W = A.waste, P = f.at(1), low = s.track('brought', n >= 5 ? 1 : 0, 6), way = s.track('straight', n >= 5 ? 1 : 0, 6), end = s.track('sixth', n === 6 ? 1 : 0, 3);
    f.camera(0); D.shine(f, 330, Math.round(lerp(58, 84, end)), { r: 11 + Math.round(end * 8), halo: 150 + end * 120 });
    f.layer(W.a, 0.1, { x: -40, y: 6 + Math.round(low * 92) }); f.layer(W.b, 0.2, { x: -40, y: 40 + Math.round(low * 66) });
    f.layer(W.sea, 0.3, { x: -40, y: 162 }); f.layer(W.land, 1, { x: -40, y: 178 });
    if (n >= 4) D.flock(P, t, 9, 110 - clamp(n === 4 ? v : 6, 0, 6) * 6, 0x8c6478);
    // the way: crooked, and then straight as a cord
    for (let y = 185; y < 270; y++) { const p = (y - 184) / 86, bend = Math.sin(p * 9 + 0.6) * 70 * p ** 0.6 * (1 - way), mid = 330 + bend - p * 50, w = 1 + p * 26; for (let d = -w; d <= w; d++) { const e = Math.abs(d) / w; if (e > 0.94 && bayer(Math.round(mid + d), y) > 0.5) continue; P.put(mid + d, y, end > bayer(Math.round(mid + d), y) * 1.2 && e < 0.8 ? 0xffe89c : e > 0.8 ? 0xc8949c : (h2(Math.round(d / 2), y) > 0.9 ? 0xd8a898 : 0xf0c4a8)); } }
    if (end > 0.05) f.light(330, 190, 220, end * 0.7, 1);
    f.layer(W.rock, 1, { x: -30, y: 200 });
    const cast = {}, cry = n >= 4;
    cast.wjohn = { person: 'baptist', scale: 2, x: 74, y: 220, dir: 1, look: n === 2 && v > 1.4 ? 'up' : 'ahead', pose: n === 2 && v < 1.4 ? 'sit' : 'stand', hold: n === 3 ? 'staff' : undefined, hand: cry ? [8, n === 5 ? -13 : -20] : n === 2 && v > 2 ? [4, -14] : null };
    if (n === 2) f.light(74, 194, 90, clamp(v - 1, 0, 1) * 0.9, 1);
    if (n >= 3) D.drawCrowd(f, s, A.mem, 'coming', n === 6 ? 26 : 12, (i) => { const p = 0.1 + h2(i, 4010) * (n === 3 ? 0.35 : 0.62), y = Math.round(184 + p * 86), side = i % 2 ? 1 : -1; return { x: Math.round(330 - p * 50 + (n === 6 ? side * (8 + p * 40 + h2(i, 4011) * 60) : (h2(i, 4011) - 0.5) * 40 * p)), y, dir: n === 6 ? (side > 0 ? -1 : 1) : -1, look: n === 6 ? 'up' : 'ahead', scale: 1 }; }, { dur: 5 });
    f.light(74, 200, 60, 0.35, 1);
    D.drawCast(f, s, A.mem, cast, { wjohn: 74 }, { wind: 0.6 });
  }

  // ---------------------------------------------------------------- the Jordan under its trees
  const BANK = [(y) => 206 - (y - 168) * 1.5, (y) => 296 + (y - 168) * 1.55 - 92 * D.smooth(clamp((y - 206) / 28, 0, 1))], FARBANK = (y) => 296 + (y - 168) * 1.55; // a bar of gravel runs out from the right bank, near us
  function paintRiver(k) {
    const water = k.layer(480, 110), banks = k.layer(480, 110), trees = [], near = k.layer(480, 270);
    fill(water, 0, 8, 480, 110, (x, y) => pick([0xf8f8c8, 0xc4d898, 0x84ac7c, 0x588470, 0x3c645c], 1.4 + Math.abs(x - 250) / 130 + (vnoise(x / 24, y / 1.5, 4101) - 0.5) * 2.2, x, y));
    fill(banks, 0, 6, 480, 110, (x, y0) => {
      const y = y0 + 160, wob = Math.sin(y / 7) * 3 + (vnoise(y / 5, x < 250 ? 1 : 2, 4102) - 0.5) * 8, l = BANK[0](y) + wob, r = BANK[1](y) - wob; if (x > l && x < r) return null;
      const d = x <= l ? l - x : x - r, dap = vnoise(x / 13, y / 4, 4103) > 0.6;
      const bar = x > 250 && y > 210 && d < 64 + vnoise(x / 9, y / 5, 4105) * 26;
      if (bar) return pick([0xfcf0c4, 0xe4d09c, 0xbca67c, 0x8c8064, 0x645f50], (d < 3 ? 2.6 : 1) + (vnoise(x / 14, y / 4, 4106) - 0.5) * 1.6 + (h2(x, y) > 0.94 ? (h2(y, x) > 0.5 ? -1 : 1.6) : 0), x, y);
      return pick(d < 3 ? [0xe8d8a0, 0xb09c70, 0x74704c] : [0xe4ec94, 0xa8c860, 0x74a04c, 0x4c783f, 0x345838, 0x24402f], (dap ? 0.8 : 2.4) + (h2(x, y) > 0.86 ? (h2(y, x) > 0.5 ? -1.4 : 1.2) : 0) + clamp(d / 200, 0, 1.4), x, y);
    });
    const PAL = [[[0xf4f8b8, 0xdcec98, 0xc0d87c, 0xa4c46c], 0xb8b888], [[0xe0ec88, 0xb8d468, 0x8cb854, 0x6c9c50], 0x94946c], [[0xc0d868, 0x8cb84c, 0x649844, 0x487c44], 0x6c7050], [[0x9cc050, 0x649444, 0x44743c, 0x305838], 0x4c5440]];
    // four pairs of trees leaning over from the banks to meet above the water, the farthest palest
    PAL.forEach(([leaf, bark], q) => {
      const L = k.layer(480, 270), z = 0.36 + q * 0.3, foot = 172 + q * 13;
      for (const side of [-1, 1]) for (let e = 0; e < 2; e++) {
        const bx = 250 + side * (46 + q * 46 + e * 26), lean = side * (34 + q * 16), top = 130 - q * 40 - e * 14, w = 3 + q * 4.2;
        for (let i = 0; i <= 500; i++) { const u = i / 500, x = bx + side * 10 * Math.sin(u * 3) - lean * u * u * 1.5, y = foot - (foot - top) * u; for (let d = -w * (1 - u * 0.6); d < w * (1 - u * 0.6); d++) L.put(x + d, y, D.mixc(bark, d * side > 0 ? 0x2c3828 : 0xf4ecc0, Math.abs(d) / w * 0.5 + (vnoise(d / 2 + 9, y / 10, 4104 + q) - 0.5) * 0.4 + 0.1)); }
      }
      // leaves in heavy sprays, thickest overhead, with hanging ends
      const sprays = 26 + q * 12;
      for (let c = 0; c < sprays; c++) {
        const a = Math.PI * (1.02 + (c / (sprays - 1)) * 0.96), R = 1 + (h2(c, 4110 + q) - 0.3) * 0.5, cx = 250 + Math.cos(a) * (78 + q * 58) * R, cy = foot - 20 + Math.sin(a) * (84 + q * 44) * R, rad = (15 + q * 12) * (0.7 + h2(c, 4111 + q) * 0.6);
        for (let i = 0; i < 190 + q * 170; i++) { const an = h2(i, c * 7 + q) * 6.3, r = Math.sqrt(h2(i, c * 7 + q + 50)) * rad, x = cx + Math.cos(an) * r * 1.25, y = cy + Math.sin(an) * r * 0.75, len = 2 + z * 5 * h2(i, c + 90), tone = clamp(1.4 + (y - cy) / rad * 1.8 + (x - 250) / 480 * 0.6 + (h2(i, c + 130) - 0.5) * 1.6, 0, 3), dx = (h2(i, c + 170) - 0.5) * 1.2; for (let j = 0; j < len; j++) L.put(x + dx * j, y + j, leaf[Math.floor(tone)]); }
      }
      trees.push(L);
    });
    // the nearest: a dark frame of leaves for the top corners and one great trunk at the left edge
    const DK = [0x5c8840, 0x3c6438, 0x284830, 0x1a3228];
    for (let c = 0; c < 40; c++) { const u = c / 39, cx = u * 480, cy = 6 + 70 * Math.abs(u - 0.5) ** 1.5 * 2.4; for (let i = 0; i < 420; i++) { const an = h2(i, c + 300) * 6.3, r = Math.sqrt(h2(i, c + 340)) * 36, x = cx + Math.cos(an) * r * 1.3, y = cy + Math.sin(an) * r * 0.8, len = 4 + h2(i, c + 380) * 7, dx = (h2(i, c + 420) - 0.5) * 1.4; for (let j = 0; j < len; j++) near.put(x + dx * j, y + j, DK[clamp(Math.floor(1.2 + (y - cy) / 24 + h2(i, c + 460) * 1.4), 0, 3)]); } }
    return { water, banks, trees, near };
  }
  const FAN = (Q, x, y) => { Q.line(x, y + 8, x + 3, y - 18, 0xc08c54, 1); for (let i = -2; i < 3; i++) Q.line(x + 3, y - 18, x + 3 + i * 2, y - 26, 0xe0b070, 1); };
  function river(f, s, A, t, v, n) {
    const R = A.river, P = f.at(1), two = { scale: 2 }, cast = {}, J = 232, WL = 226;
    f.camera(0); D.overcast(f);
    const fire = s.track('riverfire', n === 16 && v > 2.6 ? 1 : n === 17 ? 0.8 : 0, 2), glory = s.track('riverglory', n === 21 || n === 22 ? 1 : 0, 3); A.glory = glory;
    f.light(250, 150, 90, 0.7 + glory * 0.3, 1);
    f.layer(R.water, 1, { y: 160 }); f.water(0, 168, 480, 270, 167, 1);
    if (fire > 0.02) { for (let y = 200; y < 262; y++) for (let x = 120; x < 420; x++) { if (x < BANK[0](y) + 8 || x > BANK[1](y) - 8) continue; const q = vnoise(x / 9, y / 5 - t * 1.6, 4120); if (q * fire > 0.46 + bayer(x, y) * 0.2) P.glow(x, y, [1, 0.5 + (q - 0.5) * 0.9, 0.2], 1.1); } f.light(270, 226, 190, fire * 0.9, 1); }
    R.trees.forEach((L, i) => { f.layer(L, 1, { x: Math.round(Math.sin(t * (0.7 - i * 0.08) + i) * (0.6 + i * 0.3)) }); if (i === 1) f.layer(R.banks, 1, { y: 160 }); });
    // half in the river: nothing is drawn below the water's face, and rings go out from where they stand
    const wade = (x, y, o) => { const C = D.shapes({ put(a, b, c) { if (b < y) P.put(a, b, c); }, glow() {}, shadow() {}, as: (nm) => { const N = P.as(nm); return D.shapes({ put(a, b, c) { if (b < y) N.put(a, b, c); }, glow() {}, shadow() {}, as: () => C }); } }); D.person(D.scaled(C, x, y + 17, 2), x, y + 17, { blink: (t + x) % 4 < 0.12, wind: Math.sin(t) * 0.3, ...o }); for (let q = 0; q < 3; q++) { const u = D.mod(t * 0.4 + q / 3, 1), rx = 10 + u * 22; for (let a = 0; a < 6.3; a += 0.14) if (h2(Math.floor(a * 9), q) > u * 0.8) P.put(x + Math.cos(a) * rx, y + Math.sin(a) * rx * 0.2, 0xf4f8d8); } };
    // the crowd on the banks
    const stir = n === 15;
    D.drawCrowd(f, s, A.mem, 'bankers', 18, (i) => { const left = i % 2 === 0, y = [204, 206, 212, 214, 222, 220, 232, 230, 244, 240, 252, 254, 226, 224, 208, 210, 238, 248][i], x = Math.round(left ? BANK[0](y) - 14 - h2(i, 4130) * 50 : FARBANK(y) + 14 + h2(i, 4130) * 44); if (x < 16 || x > 464) return null; return { x, y, scale: y > 226 ? 1.8 : 1.4, dir: left ? 1 : -1, ...(stir ? D.idle(t, i, i % 3 ? (left ? 1 : -1) : (left ? -1 : 1)) : {}), look: n === 21 || n === 22 ? 'up' : 'ahead', hand: n === 7 && v > 1.6 && i % 3 === 0 ? [3, -19] : n === 10 && (i + Math.floor(v)) % 4 === 0 ? [7, -16] : null }; }, { dur: 2 });
    // what each verse brings to the near bank at the right
    const X = 338, Y = 242;
    if (n === 7) for (let q = 0; q < 6; q++) { const u = clamp((v - 0.6 - q * 0.3) / 6, 0, 1), sx = 352 + q * 17 - u * 30, sy = 246 + (q % 3) * 6; if (u > 0) { const V = P.as('viper'); for (let j = 0; j < 22; j++) V.rect(sx + j, sy + Math.sin(j / 2.4 - t * 5 + q) * 2, 1, 2, j % 5 < 2 ? 0x3c3430 : 0xc0a060); V.rect(sx - 3, sy - 1, 4, 3, 0x74583c); V.put(sx - 2, sy - 1, 0xf4d060); } }
    if (n === 8) { for (let q = 0; q < 6; q++) { const sx = 344 + q * 20, sy = 250 - (q % 2) * 9, k = clamp((v - 1.4 - q * 0.35) / 1, 0, 1); P.ellipse(sx, sy, 7, 4, (px, py) => pick([0xf4f0e4, 0xc4bcb0, 0x8c8488], 0.6 + (py - sy) / 4 + (px - sx) / 9, px, py)); if (k > 0) D.person(D.scaled(gilt(f.at(1, { reveal: k, shadow: false }).as('vision'), [1, 0.92, 0.66], 1), sx, sy - 2, 1), sx, sy - 2, { who: q % 2 ? 'son' : 'daughter', dir: q % 2 ? 1 : -1, look: 'up' }); f.light(sx, sy - 10, 20, k * 0.6, 1); } }
    if (n === 9) { const chop = Math.floor(v * 1.4) % 2, x = 392; for (let y = 60; y < 250; y++) { const w = 13 + clamp((y - 226) / 6, 0, 4) + Math.sin(y / 17) * 1.5; for (let d = -w; d <= w; d++) P.put(x + d + Math.sin(y / 40) * 4, y, pick([0xb0a888, 0x7c7460, 0x54503f, 0x38382f], 1.6 + d / w * 1.4 + (vnoise(d / 2.4 + 20, y / 12, 4140) - 0.5) * 1.6, x + d, y)); } P.poly([[x - 16, 236], [x - 4, 230], [x - 15, 225]], 0xf4dca8);
      P.line(x - 44, 226 - chop * 14, x - 18, 231 - chop * 2, 0xb07c4c, 2); P.poly([[x - 22, 222 - chop * 2], [x - 12, 226 - chop * 2], [x - 13, 236 - chop * 2], [x - 21, 238 - chop * 2]], 0xd8e0e8); if (!chop) for (let q = 0; q < 6; q++) P.rect(x - 16 - h2(q, Math.floor(v * 1.4)) * 20, 222 - h2(q, 3 + Math.floor(v * 1.4)) * 18, 3, 1, 0xf4dca8); }
    if (n === 10 || n === 11) { cast.rich = { ...two, person: 'nahor', x: X, y: Y, dir: 1, hand: n === 11 && v > 1 ? [9, -15] : null, ...(n === 11 && v > 0.8 && v < 3.4 ? { held: (Q, x, y) => { Q.rect(x - 6, y - 3, 12, 5, 0xd86850); Q.rect(x - 5, y + 2, 4, 8, 0xb04848); Q.rect(x + 1, y + 2, 4, 6, 0xd86850); } } : {}) }; cast.poor = { ...two, person: 'voicePoor', x: X + 36, y: Y + 2, dir: -1, look: n === 11 && v > 3 ? 'ahead' : 'down', smile: n === 11, cloth: n === 11 && v > 3.4 ? [0xf08468, 0xd05c4c, 0x8c3c40] : [0xb09c84, 0x84705c, 0x5c4c44] }; f.light(X + 18, 214, 60, 0.5, 1); }
    if (n === 12 || n === 13) { cast.pub1 = { ...two, person: 'voicePublican', x: X, y: Y, dir: n === 13 ? 1 : -1, hand: n === 13 && v > 1 ? [8, -13] : n === 12 ? [6, -14] : null }; cast.pub2 = { ...two, person: 'voicePublican', cloth: [0xc8a0c0, 0x94688c, 0x643f64], turban: WHITE, x: X + 66, y: Y - 4, dir: -1 }; if (n === 13) { cast.payer = { ...two, person: 'voicePoor', x: X + 34, y: Y + 6, dir: -1, hand: [7, -11], smile: v > 2 }; if (v > 1.4) for (let q = 0; q < 5; q++) { const a = D.mod(v * 0.8 + q / 5, 1); P.glow(X + 14 + a * 6 + (q % 2) * 3, 214 + a * 9, [1, 0.82, 0.34], 1.2); } } f.light(X + 20, 214, 60, 0.5, 1); }
    if (n === 14) { for (const [key, x, dx] of [['sol1', X, 0], ['sol2', X + 32, 1.2]]) cast[key] = { ...two, person: 'voiceGuard', turban: STEEL, x, y: Y + dx * 4, dir: -1, look: v > 2 + dx ? 'down' : 'ahead', hold: v < 2 + dx ? 'staff' : undefined, hand: v > 2 + dx ? [4, -14] : null }; for (const [x, dx] of [[X - 12, 0], [X + 22, 1.2]]) if (v > 2 + dx) { const q = clamp((v - 2 - dx) * 2.4, 0, 1); P.line(x, Y + 6, x + 34 * q, Y + 7 - 34 * (1 - q), 0xb08458, 1); } f.light(X + 16, 214, 60, 0.5, 1); }
    if (n === 17) { cast.thresher = { ...two, person: 'boaz', x: 356, y: 244, dir: -1, hand: [8, -14 - Math.round(Math.max(0, Math.sin(t * 2.2)) * 7)], held: FAN }; P.ellipse(332, 250, 24, 7, (x, y) => pick([0xffe8a0, 0xf0c060, 0xc08c40, 0x8c5c38], 1 + (y - 250) / 6 + (h2(x, y) - 0.5) * 1.6, x, y)); D.fire(P.as('fire'), t, 420, 254, 14, 26, 1); f.light(420, 238, 130, 1, 1); }
    // John in the water, and whoever comes down to him
    const JH = n === 7 ? [9, -18] : n === 9 ? [9, -16] : n === 16 ? (v > 2.4 ? [6, -22] : [5, -10]) : n === 11 || n === 13 || n === 14 ? [8, -15] : n === 18 ? [8, -17 - (Math.sin(t * 2) > 0 ? 2 : 0)] : null;
    const dip = n === 21 ? clamp((v - 0.6) / 1, 0, 1) * (1 - clamp((v - 2.2) / 1, 0, 1)) : 0;
    if (n === 21 || n === 22) { wade(J - 34, WL, { who: 'baptist', dir: 1, hand: n === 21 && v < 3 ? [9, -13] : null, look: v > 3.4 || n === 22 ? 'up' : 'ahead' }); f.light(J + 4, 200, 90, 0.35, 1); wade(J + 6, WL + 1 + Math.round(dip * 0), { who: 'jesus', dir: -1, look: 'up', hand: n === 21 && v > 3 ? [5, -17] : [4, -13] }); if (dip > 0.1) for (let q = 0; q < 18; q++) P.rect(J - 12 + q * 2, WL - 6 - h2(q, Math.floor(t * 8)) * 16 * dip, 2, 2, 0xf8fce0); }
    else { wade(J, WL, { who: 'baptist', dir: 1, hand: JH, look: n === 16 && v > 2.4 ? 'up' : 'ahead' }); f.light(J, 200, 60, 0.45, 1); if (n === 10 || n === 12 || n === 18 || n === 15) wade(J - 40, WL + 6, { who: n === 12 ? 'cainan' : 'joanna', dir: 1, look: n === 18 ? 'down' : 'ahead', hand: [4, -14] }); }
    if (n === 22) { const u = D.smooth(clamp((v - 0.6) / 3, 0, 1)), dx = Math.round(lerp(300, J + 4, u) + Math.sin(u * 9) * 6), dy = Math.round(lerp(40, 172, u)), Q = P.as('dove'), up = Math.floor(t * 7) % 2; Q.ellipse(dx, dy + 1, 7, 4, 0x7c988c); Q.ellipse(dx, dy, 6, 3, 0xffffff); Q.ellipse(dx - 6, dy - 3, 3, 2.4, 0xffffff); Q.rect(dx + 5, dy - 1, 6, 3, 0xb4c8bc); Q.rect(dx - 10, dy - 3, 2, 1, 0x5c4c3c); for (let i = 0; i < 12; i++) { const wy = up ? -i * 0.9 : -i * 0.25; Q.rect(dx - 3 + i * 0.6, dy - 2 + wy, 6, 2, i % 3 ? 0xf8fcf4 : 0x9cb4a8); } f.light(dx, dy, 60, 1, 1); }
    D.drawCast(f, s, A.mem, cast, { rich: X, poor: X + 60, pub1: X - 10, pub2: X + 90, payer: X + 34, sol1: X + 20, sol2: X + 60, thresher: 356 }, { fade: 0.7, walk: () => ({ pace: 40, max: 2 }) });
    f.layer(R.near, 1.1, { y: Math.round(Math.sin(t * 0.6)) });
  }

  // ---------------------------------------------------------------- the shaft
  function paintShaft(k) {
    const L = k.layer(480, 270), R = [0xf4d4b0, 0xc89c88, 0x94707c, 0x64506c, 0x423a58, 0x2a2844, 0x1a1a30];
    const cut = (x, y) => (y > 96 && y < 246 && Math.abs(x - 300) < 58 + 4 * Math.sin(y / 15)) || (y > 26 && y <= 96 && Math.abs(x - 300) < 17) || (y > 12 && y < 82 && x > 20 && x < 196);
    fill(L, 0, 0, 480, 270, (x, y) => {
      if (x > 20 && x < 196 && y > 12 && y < 82) return null;
      if (cut(x, y)) { const lit = Math.abs(x - 300 + (y - 90) * 0.12) / (12 + Math.max(0, y - 90) * 0.24); return pick(R, y <= 96 ? 1.4 + Math.abs(x - 300) / 9 : 2.4 + clamp(lit, 0, 2.2) * 1.2 + stone(x, y, 15, 26, 4201) * 0.8, x, y); }
      if (y < 27 && Math.abs(x - 300) < 17) return null;
      if (y >= 246 && Math.abs(x - 300) < 62) return pick(R, 2.4 + Math.abs(x - 288) / 34 + (vnoise(x / 9, y / 3, 4202) - 0.5) * 1.6, x, y);
      let near = 99; for (const [dx, dy] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) if (cut(x + dx, y + dy)) near = 4;
      const step = x > 196 && x < 244 && y > 82 + (x - 196) * 3 && y < 246 && false;
      return pick(R, 4.2 - (near < 9 ? 2 : 0) + (vnoise(x / 26, (y + x * 0.3) / 7, 4203) - 0.5) * 2.2 + (step ? -1 : 0), x, y);
    });
    // Herod's gallery: a floor, two columns, a parapet
    fill(L, 14, 82, 204, 90, (x, y) => pick(R, (y < 84 ? 0 : 1.4) + stone(x, y, 8, 30, 4204) * 0.6, x, y));
    for (const cx of [32, 184]) fill(L, cx - 6, 12, cx + 7, 82, (x, y) => pick([0xf4a07c, 0xc86458, 0x8c4050, 0x5c2c44], 1.2 + (x - cx) / 6 + (y < 18 || y > 77 ? -0.8 : 0), x, y));
    for (let q = -14; q <= 14; q += 5) for (let y = 22; y < 30; y++) L.put(300 + q, y, 0x241c2c); for (let x = 284; x < 317; x++) L.put(x, 26, 0x241c2c);
    const back = k.layer(200, 80); D.paintRange(back, { ridge: D.ridge(4205, 40, 16, 50, 0.5), cols: [0xe0a890, 0xb47880, 0x845c78, 0x5c4868], grain: 20, seed: 4205 });
    return { L, back };
  }
  function shaft(f, s, A, t, v, n) {
    const S = A.shaft, P = f.at(1), X = 300;
    f.camera(0); D.overcast(f); f.layer(S.back, 0.1, { x: 8, y: 24 }); f.layer(S.L, 1);
    D.person(D.scaled(P, 98, 82, 1.7), 98, 82, { who: 'voiceHerod', dir: 1, turban: [0xf4d070, 0xc89038], hand: n === 19 && v > 2 ? [9, -17] : [4, -12], look: n === 20 ? 'down' : 'ahead', blink: t % 4 < 0.1 });
    D.person(D.scaled(P, 68, 82, 1.7), 68, 82, { who: 'tamar', dir: 1, cloth: [0xe078a0, 0xa84878, 0x6c3058], hand: n === 19 ? [6, -13] : null, look: 'ahead', blink: (t + 2) % 4 < 0.1 });
    D.fire(P, t, 44, 62, 3, 10, 1); P.rect(41, 62, 7, 20, 0x5c3440); f.light(60, 58, 90, 0.85, 1);
    if (n === 19) { D.person(D.scaled(P, 160, 82, 1.7), 160, 82, { who: 'baptist', dir: -1, hand: [9, -16 - (Math.sin(t * 2.4) > 0 ? 2 : 0)], blink: (t + 1) % 4 < 0.1 }); f.light(160, 60, 50, 0.7, 1); }
    const down = n === 20 ? clamp((v - 0.4) / 4, 0, 1) : 0;
    if (n === 20) { const y = Math.round(lerp(90, 246, D.smooth(down))); if (down < 1) { P.line(X, 26, X, y - 50, 0xc8a478, 1); } D.person(D.scaled(P, X - 4, y, 2), X - 4, y, { who: 'baptist', dir: 1, pose: v > 6 ? 'sit' : 'stand', look: v > 5 ? 'up' : 'down' }); f.light(X, y - 24, 70, 0.8, 1); }
    f.light(X, 240, 70, 0.5, 1);
    A.shut = s.track('grille', n === 20 ? 1 : 0, 2);
  }

  // ---------------------------------------------------------------- the ladder of fathers
  const RISE = 62, FLOOR0 = 1080, LEDGES = 16, floorOf = (n) => FLOOR0 - (n - 23) * RISE;
  const edgeL = (y) => 62 + 18 * Math.sin(y / 71) + 10 * Math.sin(y / 29), edgeR = (y) => 418 + 20 * Math.sin(y / 83 + 1) + 9 * Math.sin(y / 31);
  const NAMES = { // who stands on each ledge, the son first
    23: ['jesus', 'nazjoseph', 'eli'], 24: ['cainan', 'nahor', 'lot', 'jabal', 'gideon'], 25: ['haran', 'shem', 'laban', 'eliezer', 'amram'], 26: ['japheth', 'terah', 'boaz', 'cainan', 'reuel'], 27: ['lot', 'jabal', 'nehemiahless', 'haran', 'shem'],
    28: ['laban', 'nahor', 'eliezer', 'amram', 'gideon'], 29: ['terah', 'cainan', 'reuel', 'japheth', 'jabal'], 30: ['shem', 'haran', 'lot', 'laban', 'nahor'], 31: ['amram', 'gideon', 'eliezer', 'jonathan', 'david'], 32: ['eli', 'reuel', 'boaz', 'haran', 'lot'],
    33: ['aaron', 'jabal', 'laban', 'shem', 'joseph'], 34: ['jacob', 'isaac', 'abram', 'terah', 'nahor'], 35: ['cainan', 'haran', 'reuel', 'lot', 'jabal'], 36: ['amram', 'laban', 'shem', 'noah', 'lamech'], 37: ['eli', 'enoch', 'gideon', 'haran', 'cainan'], 38: ['enos', 'seth', 'adam'],
  };
  NAMES[27][2] = 'solomonless'; for (const n in NAMES) NAMES[n] = NAMES[n].map((w) => (D.PEOPLE[w] ? w : 'jacob'));
  function paintFathers(k) {
    const H = FLOOR0 + 120, L = k.layer(480, H);
    const ZONES = [ // rock as it changes on the way up, from the top down
      [0, [0xfcf0b0, 0xc8dc7c, 0x90b85c, 0x64904c, 0x466c44, 0x305040]], [230, [0xf8dcb0, 0xdca888, 0xb0786c, 0x7c5464, 0x543c58, 0x382c48]], [480, [0xd8b8c0, 0xa88498, 0x7c6088, 0x584870, 0x3c3458, 0x282644]], [800, [0xa8bcd0, 0x7c90b4, 0x586c98, 0x40507c, 0x2c385c, 0x1e2844]], [1060, [0xb0c8a8, 0x7c9c88, 0x587868, 0x3f5a54, 0x2c4040, 0x1e2c30]],
    ];
    const zone = (y, x) => { const j = y + (vnoise(x / 20, y / 14, 4301) - 0.5) * 90; let z = ZONES[0][1]; for (const [from, cols] of ZONES) if (j >= from) z = cols; return z; };
    for (let y = 0; y < H; y++) for (let x = 0; x < 480; x++) {
      const top = floorOf(38); if (y < top - 4) continue;
      const l = edgeL(y) + (vnoise(y / 5, 1, 4302) - 0.5) * 8, r = edgeR(y) + (vnoise(y / 5, 2, 4302) - 0.5) * 8; if (x < l || x > r) continue;
      const i = Math.ceil((FLOOR0 - y) / RISE), floor = FLOOR0 - i * RISE, d = y - floor, wave = Math.sin(x / 26 + i * 2) * 1.6; // d: rows below this ledge's floor
      const out = Math.min(x - l, r - x), cols = zone(y, x);
      if (i > 15 && y < top + 0) continue;
      let tone;
      if (d < 7 + wave) tone = 0.3 + d / 9 + (h2(x, y) > 0.8 ? 0.7 : 0);                     // the floor of the ledge, catching the light
      else if (d < 15 + wave) tone = 4.2 - (d - 7) / 10;                                      // the overhang under it, black
      else tone = 2.4 + clamp(1 - out / 26, 0, 1) * -1.1 + (x - 240) / 300 + (vnoise(x / 11, y / 19, 4303) - 0.5) * 1.8 + (vnoise((x + y * 0.5) / 4, y / 9, 4304) > 0.76 ? 0.9 : 0);
      L.put(x, y, pick(cols, tone, x, y));
      if (d >= 0 && d < 3 && y > 420 && h2(x, i + 4305) > 0.72 && y < H) { const g = 2 + h2(x, 4306) * 5; for (let q = 0; q < g; q++) L.put(x, y - q, cols[q > g / 2 ? 0 : 1]); }
    }
    const put = (n, x, fn) => fn(x, floorOf(n) + 2);
    // at 3:27, exile: a stepped tower far off, cut in the rock. 3:31 a stone seat; 3:32 sheaves; 3:34 a tent; 3:36 a small ark
    put(27, 392, (x, y) => { for (let i = 0; i < 5; i++) fill(L, x - 24 + i * 4, y - 7 - i * 7, x + 24 - i * 4, y - i * 7, (px, py) => pick([0xf0c89c, 0xb88868, 0x7c5c5c], 0.4 + (px - x) / 26 + (D.mod(py - y, 7) < 1 ? -0.6 : 0.4), px, py)); });
    put(32, 390, (x, y) => { for (const dx of [-14, 0, 13]) for (let i = 0; i < 90; i++) { const u = h2(i, dx + 50) - 0.5, h = h2(i, dx + 60) * 26; L.put(x + dx + u * (4 + Math.abs(h - 11) * 0.7), y - h, h > 19 ? 0xffe8a0 : h > 9 && h < 12 ? 0xa05c40 : i % 2 ? 0xe8b858 : 0xb88440); } });
    const tent = D.paintTent(k, { w: 62, h: 34, poles: 3, cols: [0xd8a080, 0x9c645c, 0x5c3c4c], open: [0.3, 0.7] });
    const tree = D.paintPlant(k, 'oak', 4310, 1.5, [0xfff8a8, 0xdce86c, 0xa0c84c, 0x68983f, 0x447038]);
    const at = (x, y) => tree.mask[Math.round(y) * tree.w + Math.round(x)]; for (let i = 0; i < 60; i++) { const x = 10 + h2(i, 4311) * (tree.w - 20), y = 12 + h2(i, 4312) * tree.h * 0.5; if (at(x, y) && at(x, y + 4)) tree.ellipse(x, y, 2.6, 2.6, (px, py) => (px < x && py < y ? 0xffb088 : 0xe85444)); }
    const ark = k.layer(D.ARK.w, D.ARK.h); D.paintArk(ark, 'pitched'); const tinyArk = k.layer(Math.ceil(D.ARK.w / 4), Math.ceil(D.ARK.h / 4)); for (let y = 0; y < tinyArk.h; y++) for (let x = 0; x < tinyArk.w; x++) { const q = Math.min(ark.h - 1, y * 4 + 2) * ark.w + Math.min(ark.w - 1, x * 4 + 2); if (ark.mask[q]) tinyArk.put(x, y, [ark.alb[q * 3], ark.alb[q * 3 + 1], ark.alb[q * 3 + 2]]); }
    const mist = k.layer(520, 60); D.paintCloud(mist, 'cumulus', 4313, [0xfff8e0, 0xf4e0c8, 0xd0c0cc, 0xa4a0c0], 0.6);
    return { L, tent, tree, tinyArk, mist };
  }
  function fathers(f, s, A, t, v, n) {
    const F = A.fathers, i0 = n - 23, look = floorOf(n) - 196, camY = s.track('climb', look, 3.2), P = f.at(1);
    f.camera(0, camY);
    const up = clamp((FLOOR0 - 196 - camY) / (15 * RISE), 0, 1);
    D.overcast(f); D.drawStars(f, t, A.stars, clamp(1.1 - Math.max(0, up - 0.72) * 5, 0, 1));
    D.drift(f, t, F.mist, 0.3, 3, { y: 70 + Math.round(camY * 0) , x: -20 });
    if (up > 0.8) f.light(240, camY + 40, 300, (up - 0.8) * 1, 1);
    f.layer(F.L, 1);
    if (Math.abs(n - 34) < 3) D.place(f, F.tent, 380, floorOf(34) + 3);
    if (Math.abs(n - 36) < 3) f.layer(F.tinyArk, 1, { x: 362 - 20, y: floorOf(36) + 3 - F.tinyArk.h });
    if (n >= 35) D.place(f, F.tree, 262, floorOf(38) + 4);
    if (n >= 37) f.light(240, floorOf(38) - 60, 200, 0.12 * clamp((up - 0.85) * 7, 0, 1), 1);
    for (let m = Math.max(23, n - 3); m <= Math.min(38, n + 2); m++) {
      const who = NAMES[m], y0 = floorOf(m) + 3, dirn = m % 2 ? 1 : -1, wide = m === 23 || m === 38 ? 44 : 40;
      who.forEach((w, i) => {
        const old = h2(i, m) > 0.7, y = y0 + Math.round(h2(i, m + 91) * 5);
        const x = Math.round((m === 38 ? 150 : 200) + (dirn > 0 ? i : who.length - 1 - i) * wide - (m === 23 ? 20 : 60) + (m === 38 ? 10 : 0) + (h2(i, m + 90) - 0.5) * 18), on = m < n ? 1 : m > n ? 0 : clamp((v - 0.5 - i * 0.55) / 0.5, 0, 1), z = 1.4, asks = m === n && on > 0.5 && v < 0.5 + (i + 1) * 0.55 + 0.6;
        const extra = m === 31 && i === 4 ? { turban: [0xf4d070, 0xc89038] } : m === 38 && i === 2 ? { wear: 'skins' } : m === 34 && i < 3 ? { hold: 'staff' } : {};
        if (m === n || on > 0) f.light(x, y - 18, 24 + on * 8, on * (m === n ? 0.8 : 0.22), 1);
        D.person(D.scaled(P, x, y, z), x, y, { who: w, figure: m === n ? undefined : 'crowd', dir: m === 23 && i === 0 ? 1 : -dirn, old: old && w !== 'jesus' && w !== 'nazjoseph' && w !== 'adam', look: m === 38 ? 'up' : 'ahead', hand: on > 0.4 && i > 0 && (asks || m < n) ? [9, -15] : null, blink: (t + i + m) % 4 < 0.1, ...extra });
      });
    }
    if (n === 23) f.light(160, floorOf(23) - 20, 90, 0.8, 1);
    A.up = up; A.camY = camY;
  }

  D.scene({
    id: 'voice',
    textArea: 'top',
    verses: {
      '3:1': 'Dusk among the marble rulers: Tiberius as high as the sky, then Pilate, Herod, Philip and Lysanias, with torches at their feet.',
      '3:2': 'Far from all of them, on a rock by a white salt flat, John gets up and lifts his face: the word has come to him.',
      '3:3': 'He takes his staff, and the first people come along the crooked road to hear.',
      '3:4': 'He cries out over the empty land, and birds go up.',
      '3:5': 'The mountains sink down, and the crooked road pulls straight.',
      '3:6': 'The sun stands at the end of the road, and people on both sides look up into it.',
      '3:7': 'In the green tunnel of the Jordan he points at the crowd on the bank, and vipers slide out through the grass.',
      '3:8': 'Along the bank children of light stand up on the stones.',
      '3:9': 'An axe bites at the root of a tree.',
      '3:10': 'The people call out to him from both banks, and one looks at a man in rags.',
      '3:11': 'He gives the man his second coat.',
      '3:12': 'Tax collectors come down to the water.',
      '3:13': 'One of them counts coins back into a poor man’s hand.',
      '3:14': 'Two soldiers listen, and let their staves fall.',
      '3:15': 'All along the banks people turn to each other and wonder.',
      '3:16': 'John points at the water, and then up; and the river runs with fire.',
      '3:17': 'A man tosses wheat with a fan. The grain falls in a heap, and the chaff blows into the flames.',
      '3:18': 'Green light again. John goes on preaching, up to his waist in the river.',
      '3:19': 'On a gallery in the rock, John points straight at Herod, with Herodias beside him.',
      '3:20': 'He is let down on a rope into a shaft, and the grille shuts over him.',
      '3:21': 'Jesus stands in the river with John, praying, and the leaves open over him on pure light.',
      '3:22': 'A dove comes down through the light and rests over him.',
      '3:23': 'Night, at the foot of a pillar of rock. Jesus, and Joseph with a hand on him, and Heli behind.',
      '3:24': 'The camera climbs. On the next ledge five fathers light up, one after another.',
      '3:25': 'Another ledge: Mattathias, Amos, Naum, Esli, Nagge.',
      '3:26': 'Maath, Mattathias, Semei, Joseph, Juda.',
      '3:27': 'Zorobabel and Salathiel, in the exile, with a tower of Babylon behind them.',
      '3:28': 'Melchi, Addi, Cosam, Elmodam, Er.',
      '3:29': 'Jose, Eliezer, Jorim, Matthat, Levi.',
      '3:30': 'Simeon, Juda, Joseph, Jonan, Eliakim.',
      '3:31': 'At the end of this ledge stands David, in his crown.',
      '3:32': 'Jesse, Obed, and Boaz, beside his sheaves.',
      '3:33': 'The rock turns red. Aminadab, Aram, Esrom, Phares, and Juda.',
      '3:34': 'Jacob, Isaac and Abraham, with their staves, before a tent.',
      '3:35': 'Saruch, Ragau, Phalec, Heber, Sala.',
      '3:36': 'Shem and Noah, and a small ark aground on the rock.',
      '3:37': 'The sky grows light. Methuselah, Enoch, Jared, Maleleel, Cainan.',
      '3:38': 'The top: Enos, Seth, and Adam, under a green tree, looking up into the light he came from.',
    },
    setup(k) {
      const bars = k.layer(900, 80); D.paintCloud(bars, 'bars', 4401, [0xf0a888, 0xc07880, 0x885870, 0x584060], 0.5);
      return { mem: {}, bars, rulers: paintRulers(k), waste: paintWaste(k), river: paintRiver(k), shaft: paintShaft(k), fathers: paintFathers(k), stars: D.makeStars(190, 520, 230) };
    },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      A.where = where; A.n = n;
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), { rulers: 190, waste: 170, river: 172, shaft: 80, fathers: 230 }[where], 2.4);
      f.haze = where === 'river' ? 0.12 : 0.09; f.wash = 0.45;
      ({ rulers, waste, river, shaft, fathers })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {
      const t = s.now, v = s.vt, n = A.n;
      if (A.where === 'river') {
        D.shaft(f, t, 250, 230, 0.35 + A.glory * 0.6, { spread: 50 + A.glory * 40, lean: 60, color: n === 17 ? 0xffc078 : 0xfff8c8 });
        if (n === 17) for (let i = 0; i < 70; i++) { const u = D.mod(h2(i, 4411) + t * 0.45, 1); f.blend(338 + u * 90, 214 - Math.sin(u * 3) * 26 + h2(i, 4412) * 26 + u * 20, u > 0.8 ? 0xff9040 : 0xffe8a0, 0.95); }
        if (n !== 17) for (let i = 0; i < 22; i++) { const u = D.mod(h2(i, 4413) + t * 0.03, 1); f.blend(80 + h2(i, 4414) * 330 + Math.sin(t * 0.8 + i) * 12, 220 - u * 130, 0xfffcd0, 0.7 * Math.sin(u * 3.1)); }
      }
      if (A.where === 'shaft') D.shaft(f, t, 296, 250, 0.75 - A.shut * 0.25, { spread: 30, lean: 8, color: 0xfff0d0 });
      if (A.where === 'waste' && n === 2) D.shaft(f, t, 74, 220, clamp(v - 0.8, 0, 1) * 0.7, { spread: 34, lean: 60, color: 0xfff8e0 });
      if (A.where === 'fathers' && A.up > 0.86) D.shaft(f, t, 240, 210, (A.up - 0.86) * 5, { spread: 120, lean: 0, color: 0xfffce0 });
    },
  });
})(globalThis.Diorama);
