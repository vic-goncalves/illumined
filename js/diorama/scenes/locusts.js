// Exodus 10. Go in to Pharaoh, that you may tell your son what I have done in Egypt. How long will you
// refuse? Tomorrow the locusts: they shall cover the earth and eat every tree the hail left. Pharaoh's
// servants plead; he would let only the men go, and drives Moses and Aaron out. Moses stretches out his rod,
// an east wind blows all day and all night, and in the morning the locusts cover the land until no green
// thing is left. Pharaoh calls in haste: I have sinned; a west wind carries them into the Red Sea. Then a
// darkness that can be felt, three days, but the children of Israel have light in their dwellings. Pharaoh:
// go, but leave your flocks. Not a hoof shall be left behind. See my face no more.
// Its own: the valley from the cliff. From the top of the eastern scarp we look down on the whole green
// valley, the Nile through it, and watch the locusts darken it and eat it brown in patches; then it goes
// black but for Goshen's lamps. Between, Pharaoh's walled garden seen from under his vine arbour, green,
// then crawling, then stripped.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, clamp, mixc, lerp, rgb } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => ((n >= 12 && n <= 15) || n === 18 || n === 19 || (n >= 21 && n <= 23) ? 'scarp' : 'garden');

  const SKIES = {
    morning: { cols: [0x76a6d8, 0xa2c2e0, 0xd4dedc, 0xeee4c6, 0xf4e0b6], amb: [1.02, 0.98, 0.9] },
    crawling: { cols: [0x7a6a52, 0x988260, 0xb49a6e, 0xc4a676, 0xd0b082], amb: [0.9, 0.82, 0.7] },
    stripped: { cols: [0x98aec4, 0xbac2c2, 0xdad2be, 0xe8d6b2, 0xeedaae], amb: [1.04, 0.98, 0.9] },
    dim: { cols: [0x16161e, 0x24222c, 0x34303a, 0x443c44, 0x524850], amb: [0.42, 0.4, 0.48] },
    noon: { cols: [0x6698d0, 0x94b6dc, 0xc6d6e0, 0xe6e2d0, 0xf0e0c0], amb: [1.04, 1.0, 0.92] },
    windy: { cols: [0x46466c, 0x846c86, 0xc48c76, 0xdea676, 0xeabe86], amb: [0.9, 0.78, 0.72] },
    swarm: { cols: [0x584838, 0x786246, 0x967c56, 0xac8e5e, 0xb89866], amb: [0.74, 0.66, 0.56] },
    westwind: { cols: [0x7898c0, 0xa2b6c8, 0xcacec2, 0xe0d4b2, 0xeAd6aa], amb: [1.0, 0.96, 0.88] },
    felt: { cols: [0x060608, 0x0a0a0e, 0x0e0e12, 0x121216, 0x161418], amb: [0.18, 0.18, 0.22] },
  };
  const skyOf = (n) => (n <= 11 ? 'morning' : n === 12 ? 'noon' : n === 13 ? 'windy' : n <= 15 ? 'swarm' : n <= 17 ? 'crawling'
    : n <= 19 ? 'westwind' : n === 20 ? 'stripped' : n === 21 ? 'windy' : n <= 23 ? 'felt' : 'dim');

  // A copy of a painted plant with its green eaten: 'swarmed' turns the leaves to a crust of locusts,
  // 'bare' leaves only stalks and midribs.
  function eaten(k, L, how, seed) {
    const E = k.layer(L.w, L.h);
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
      const p = y * L.w + x; if (!L.mask[p]) continue;
      const c = [L.alb[p * 3], L.alb[p * 3 + 1], L.alb[p * 3 + 2]], leaf = c[1] > c[0] * 1.02 && c[1] > c[2];
      if (!leaf) { E.put(x, y, c); continue; }
      const r = h2(x + seed, y);
      if (how === 'swarmed') E.put(x, y, r < 0.35 ? 0x5a4a2e : r < 0.6 ? 0x8a7040 : r < 0.75 ? 0xb49a5a : c);
      else if (r < 0.16) E.put(x, y, r < 0.08 ? 0xa89870 : 0x7a6a4c);
    }
    return E;
  }
  // Locusts: a body two pixels long and a wing glint, at screen or world pixel (x, y).
  const locust = (P, x, y, dir) => { P.put(x, y, 0x5a4626); P.put(x + dir, y, 0x8a6e3a); P.put(x, y - 1, 0xc8b078); };

  // ================================================================ the garden (10:1-11, 16-17, 20, 24-29)
  const WALL = 112, NEAR = 206, TERRACE = 214;
  const poolHalf = (wy) => lerp(20, 80, clamp((wy - 120) / (NEAR - 120), 0, 1));
  function paintGarden(k) {
    const back = k.layer(520, 130);
    D.paintRange(back, { ridge: (x) => 96 + Math.sin(x / 60) * 4 + vnoise(x / 20, 0, 1011) * 5, cols: [0xecd8c4, 0xdcc0aa, 0xc4a690, 0xaa8e7a], foot: 0xe8d6c0, grain: 26, light: -1, seed: 1012 });
    for (let x = 0; x < 520; x++) for (let y = 100; y <= WALL + 2; y++) { const gate = x > 270 && x < 290 && y > 103; back.put(x, y, gate ? (y < 106 ? 0x6a5a48 : 0x2a2420) : y < 102 ? 0xfaf2e2 : y === 102 ? 0xc8b8a0 : (x * 7 + y) % 37 === 0 ? 0xd8ccb8 : 0xece2d0); }
    const land = (bare) => {
      const L = k.layer(520, 270);
      D.paintLand(L, {
        top: 0, line: WALL + 2, seed: 1013, cols: bare ? [0xd8c8a8, 0xccb894, 0xbca484, 0xa89070, 0x96805e] : [0xb4c690, 0x9cb87a, 0x84a866, 0x6c9654, 0x5a8448],
        marks: bare ? [['clod', 8, [0xe4d4b4, 0xb09878, 0x806a50]]] : [['grass', 10, [0xc4d898, 0x80a45e, 0x4e7040]]],
        over: (x, wy, p) => {
          if (wy < 118) return null;
          const d = Math.abs(x - 40 - 240), hw = poolHalf(wy), path = hw + lerp(5, 26, p);
          if (wy <= NEAR && d < hw) return wy % 6 === 0 && h2(x >> 3, wy) > 0.45 ? 0xc8dce4 : mixc(0x8cb2c4, 0x4a7896, p);
          if (wy <= NEAR + 2 && d < hw + 1.5) return 0xe8dcc4;
          if (d < path) return (x + wy) % 11 === 0 ? 0xd4c098 : 0xe6d6b2;
          if (!bare && wy > 130 && (Math.floor(d / 9) % 3 === 1) && h2(x, wy) > 0.84) return h2(wy, x) > 0.5 ? 0x5a7ac0 : 0xd85a4a; // cornflowers and poppies in the beds
          return null;
        },
      });
      return L;
    };
    // lotus pads on the pool
    const pads = k.layer(520, 270);
    for (let i = 0; i < 16; i++) { const wy = 130 + h2(i, 1014) * 70, hw = poolHalf(wy), x = 280 + (h2(i, 1015) - 0.5) * hw * 1.6, r = 1 + (wy - 120) / 40; pads.ellipse(x, wy, r * 1.6, r * 0.6, 0x5a8a4a); if (i % 4 === 0) { pads.put(x, wy - r * 0.6 - 1, 0xf4eef0); pads.put(x + 1, wy - r * 0.6 - 1, 0xe8b8c8); } }
    // the trees along the pool: palms and sycamores, smaller as they go away
    const SYC = [0xa4bc78, 0x7c9c5a, 0x5a7c46, 0x40603a, 0x2e4630];
    const trees = [];
    for (let i = 0; i < 5; i++) for (const side of [-1, 1]) {
      const u = i / 4, wy = Math.round(lerp(124, 200, Math.pow(u, 1.1))), hw = poolHalf(wy), x = Math.round(240 + side * (hw + lerp(18, 50, u))), palm = (i + (side > 0 ? 1 : 0)) % 2 === 0;
      const L = palm ? D.paintPlant(k, 'date', 1020 + i * 2 + side, lerp(0.34, 0.92, u)) : D.paintPlant(k, 'oak', 1030 + i * 2 + side, lerp(0.22, 0.6, u), SYC);
      trees.push({ L, x, y: wy, sw: eaten(k, L, 'swarmed', i * 7), bare: eaten(k, L, 'bare', i * 7) });
    }
    trees.sort((a, b) => a.y - b.y);
    // the arbour overhead: beams, and a vine hanging from them
    const arbour = k.layer(480, 64);
    for (let x = 0; x < 480; x++) for (let y = 0; y < 7; y++) arbour.put(x, y, y === 6 ? 0x3a2a22 : y < 2 ? 0x8a6a4c : 0x6a503a);
    for (let x = 14; x < 480; x += 38) for (let y = 0; y < 16; y++) arbour.put(x, y, 0x4e3a2c);
    const leaf = (cx, cy, r, i) => { for (let dy = -r; dy <= r; dy++) for (let dx = -r - 1; dx <= r + 1; dx++) { const q = Math.abs(dx) / (r + 1.2) + Math.abs(dy) / (r + 0.4); if (q > 1 || (dy === -r && dx === 0)) continue; arbour.put(cx + dx, cy + dy, dy < 0 && dx > -1 ? 0x84a45a : q > 0.7 ? 0x3a5630 : dx === 0 ? 0x4a6a38 : i % 3 ? 0x5e8044 : 0x6a8c4c); } };
    for (let i = 0; i < 90; i++) leaf(h2(i, 1042) * 480, 6 + h2(i, 1043) * 10, 3 + Math.round(h2(i, 1044) * 2), i);
    for (let i = 0; i < 30; i++) {
      let x = h2(i, 1040) * 480, y = 8; const end = 22 + h2(i, 1041) * 32;
      for (let j = 0; y < end; j++) { x += Math.sin(j * 0.45 + i) * 0.9; y += 0.9; arbour.put(x, y, 0x5a4232); if (j % 5 === 2) leaf(Math.round(x + (j % 10 < 5 ? -3 : 3)), Math.round(y), 2 + (j % 3 === 0 ? 1 : 0), i + j); }
    }
    for (let i = 0; i < 14; i++) { const gx = 20 + h2(i, 1046) * 440, gy = 22 + h2(i, 1047) * 22; for (let j = 0; j < 6; j++) for (let d = -(3 - j / 2); d <= 3 - j / 2; d++) if ((d + j) % 2 === 0) arbour.put(gx + d, gy + j, j < 2 ? 0x6a4a78 : 0x4e3460); }
    // the terrace under it, and its two posts
    const terrace = k.layer(480, 270);
    for (let y = TERRACE; y < 270; y++) for (let x = 0; x < 480; x++) {
      const p = (y - TERRACE) / 56, joint = (y - TERRACE) % Math.round(8 + p * 10) === 0 || Math.round((x - 240) / (1 + p * 1.6)) % 44 === 0;
      terrace.put(x, y, y < TERRACE + 2 ? 0xf2e8d4 : y < TERRACE + 5 ? 0xa8987c : joint ? 0xbcae94 : mixc(0xdcd0b8, 0xccbea4, vnoise(x / 30, y / 8, 1048)));
    }
    for (const px of [0, 470]) for (let y = 0; y < 270; y++) for (let d = 0; d < 10; d++) terrace.put(px + d, y, d < 2 ? 0x9a7a5a : d < 7 ? 0x6a503a : 0x4a3828);
    return { back, land: land(false), bareLand: land(true), pads, trees, arbour, arbourSw: eaten(k, arbour, 'swarmed', 3), arbourBare: eaten(k, arbour, 'bare', 3), terrace };
  }
  function garden(f, s, A, t, v, n) {
    f.camera(s.track('gcam', 0, 1));
    const crawl = s.track('crawl', n === 16 || n === 17 ? 1 : 0, 3), bare = s.track('bare', n >= 16 ? 1 : 0, 3);
    if (n >= 24) D.overcast(f); else D.shine(f, n >= 20 ? 120 : 70, 24, { r: 9, halo: 70, veil: crawl * 0.7 });
    f.layer(A.G.back, 1, { x: -40 });
    f.layer(A.G.land, 1, { x: -40, reveal: 1 - bare, seed: 3 });
    if (bare > 0.01) f.layer(A.G.bareLand, 1, { x: -40, reveal: bare, seed: 3 });
    f.layer(A.G.pads, 1, { x: -40, reveal: 1 - bare * 0.7, seed: 4 });
    const plain = 1 - Math.max(crawl, bare);
    for (const tr of A.G.trees) {
      if (plain > 0.01) D.place(f, tr.L, tr.x, tr.y, { reveal: plain, seed: 5 });
      if (crawl > 0.01) D.place(f, tr.sw, tr.x, tr.y, { reveal: crawl, seed: 6, flat: true });
      if (bare - crawl > 0.01) D.place(f, tr.bare, tr.x, tr.y, { reveal: bare - crawl, seed: 7, flat: true });
    }
    f.layer(A.G.terrace, 1);
    // locusts crawling on the paths and the terrace (10:16-17)
    if (crawl > 0.01) { const P = f.at(1).as('crowd'); for (let i = 0; i < 260 * crawl; i++) { const x = (h2(i, 1) * 480 + Math.sin(t * 0.7 + i) * 4) | 0, y = (120 + Math.pow(h2(i, 2), 0.6) * 148) | 0; locust(P, x, y, i % 2 ? 1 : -1); } }
    // the lamp in the half-dark (10:24-29)
    const lamp = s.track('lamp', n >= 24 ? 1 : 0, 2);
    if (lamp > 0.01) {
      const P = f.at(1); P.rect(424, 196, 2, 44, 0x4a3a2c); P.rect(418, 192, 14, 4, 0x8a6a4a);
      D.fire(P.as('lamp'), t, 425, 191, 2, 6, lamp);
      f.light(425, 186, 150, 1.1 * lamp, 1);
    }
    // who stands where: Moses and Aaron come from the gate (10:1-2), then stand on the terrace
    const at = {};
    const onTerrace = (n >= 3 && n <= 5) || (n === 6 && v < 1) || (n >= 8 && n <= 10) || (n === 11 && v < 0.8) || n === 16 || n === 17 || (n >= 24 && n <= 28) || (n === 29 && v < 1.2);
    const leaving = (n === 6 && v >= 1) || (n === 11 && v >= 0.8) || (n === 29 && v >= 1.2);
    if (n === 1) { at.mosesFar = { person: 'moses', x: 234, y: 121, dir: -1, hold: 'staff' }; at.aaronFar = { person: 'aaron', x: 246, y: 122, dir: -1 }; }
    if (n === 2) { at.mosesMid = { person: 'moses', x: v < 0.5 ? 204 : 176, y: 168, dir: -1, scale: 2, hold: 'staff' }; at.aaronMid = { person: 'aaron', x: v < 0.5 ? 222 : 196, y: 172, dir: -1, scale: 2 }; }
    if (onTerrace || leaving) {
      const out = leaving ? -60 : null;
      at.moses = { person: 'moses', x: out ?? 140, y: 256, dir: leaving ? -1 : 1, scale: 3, hold: 'staff', look: n === 21 ? 'up' : 'ahead',
        hand: leaving ? null : { 3: [8, -14], 4: [9, -20], 5: [6, -22], 9: [9, -10], 16: null, 17: null, 25: [8, -14], 26: [9, -6], 29: [8, -12] }[n] ?? null };
      at.aaron = { person: 'aaron', x: out !== null ? -90 : 102, y: 262, dir: leaving ? -1 : 1, scale: 3, look: n === 16 ? 'down' : 'ahead' };
      if (n === 9) at.aaron.hand = [7, -16];
    }
    const kneel = n === 17;
    at.pharaoh = { person: 'newking', x: kneel ? 300 : 352, y: 250, dir: n === 20 || n === 27 ? 1 : -1, scale: 3, pose: kneel ? 'kneel' : 'stand', look: n === 16 || n === 17 ? 'down' : 'ahead',
      hand: { 7: null, 8: [8, -14], 10: [6, -22], 11: [9, -12], 16: [8, -12], 17: [7, -16], 24: [8, -14], 28: [9, -12] }[n] ?? null };
    at.fan = { person: 'egyptwoman', x: 414, y: 244, dir: -1, scale: 3, hand: [3, -22] };
    if (n === 7) { at.servant0 = { person: 'egyptian', x: 300, y: 252, dir: 1, scale: 3, pose: 'kneel', hand: [7, -16] }; at.servant1 = { person: 'egyptian', cloth: [0xf4f0e4, 0x8a6a3a, 0x5a4428], x: 262, y: 246, dir: 1, scale: 3, hand: [8, -12] }; }
    if (n === 11) at.guard = { person: 'egyptian', cloth: [0xf4f0e4, 0xa83a2e, 0x6e2a24], x: v < 0.8 ? 236 : 60, y: 244, dir: -1, scale: 3, hold: 'staff', hand: v < 0.8 ? [9, -12] : null };
    D.drawCast(f, s, A.gMem, at, { mosesFar: 234, aaronFar: 246, mosesMid: 204, aaronMid: 222, moses: -40, aaron: -70, pharaoh: 352, fan: 414, servant0: 300, servant1: 262, guard: 236 },
      { walk: (key) => ({ pace: key === 'guard' ? 60 : 44, max: 2.6 }), wind: n === 5 ? 0.8 : 0.3 });
    f.layer(crawl > 0.5 ? A.G.arbourSw : bare > 0.5 ? A.G.arbourBare : A.G.arbour, 1);
    A.dark = n >= 24;
  }

  // ================================================================ the scarp over the valley (10:12-15, 18-19, 21-23)
  const VH = 74;
  const nile = (wy) => 250 + Math.sin(wy / 16) * 30 + (wy - VH) * 0.7;
  function valleyColour(x, wy, p, brown) {
    const wx = x - 20, dn = Math.abs(wx - nile(wy)), nw = 1 + (wy - VH) * 0.05;
    if (dn < nw) return (wy % 5 === 0 && h2(x, wy) > 0.5) ? 0xd8e2e8 : mixc(0x9ab8c8, 0x6a90a8, p);
    if (dn < nw + 1) return 0x8a7a5a;
    const ragged = vnoise(0, wy / 4, 1050) * 12;
    if (wy > 166 + ragged * 0.7 || wx < 20 + (wy - VH) * 0.2 + ragged || wx > 520 - (wy - VH) * 0.5 - ragged) return null; // the desert edges: ground colour
    const cw = 7 + p * 16, ch = 2 + p * 5, gx = (wx - (wy - VH) * 0.3) / cw, gy = (wy - VH) / ch;
    if (gx - Math.floor(gx) < 0.9 / cw || gy - Math.floor(gy) < 0.6 / ch) return brown ? 0x7a6448 : 0x8a7a54; // the dykes between plots
    const cell = h2(Math.floor(gx), Math.floor(gy));
    const grove = (dn < nw + 6 + p * 10 && vnoise(wx / 5, wy / 2, 1051) > 0.55) || vnoise(wx / 8, wy / 3, 1049) > 0.8;
    if (brown) return grove ? (h2(x, wy) > 0.6 ? 0x6a5a40 : 0x5a4a36) : cell > 0.7 ? 0xa48c64 : cell > 0.35 ? 0x94805c : 0x8a7452;
    if (grove) return h2(x, wy) > 0.6 ? 0x3e5e34 : 0x2e4a2c;
    if (cell > 0.965) return (x + wy) % 3 ? 0xece2cc : 0xbcae94; // a village
    return cell > 0.8 ? 0xc0bc70 : cell > 0.55 ? 0x94b462 : cell > 0.25 ? 0x7ca456 : 0x66904a;
  }
  function paintScarp(k) {
    const hills = k.layer(560, 90);
    D.paintRange(hills, { ridge: (x) => 62 + Math.sin(x / 50) * 3 + vnoise(x / 18, 0, 1052) * 5, cols: [0xe8c8b4, 0xd8b4a0, 0xc09c8c, 0xa88878], foot: 0xe4d0bc, grain: 30, light: -1, seed: 1053 });
    const valley = (brown) => { const L = k.layer(560, 270); D.paintLand(L, { top: 0, line: VH, seed: 1054, cols: [0xe0d0b4, 0xd8c4a0, 0xccb48c, 0xc0a47c, 0xb4966e], over: (x, wy, p) => valleyColour(x, wy, p, brown) }); return L; };
    const goshen = k.layer(560, 270);
    for (let i = 0; i < 26; i++) { const x = 50 + h2(i, 1055) * 90, y = 118 + h2(i, 1056) * 22, w = 3 + Math.round(h2(i, 1057) * 3); goshen.rect(x, y - 2, w, 3, 0x2a2420); goshen.glow(x + 1, y - 1, [1, 0.8, 0.44], 2); goshen.glow(x + 1, y - 2, [1, 0.7, 0.36], 1.4); if (w > 4) goshen.glow(x + 3, y - 1, [1, 0.72, 0.36], 1.8); }
    // the scarp top under our feet: pale limestone, its edge falling away into the valley
    const rock = k.layer(560, 110);
    for (let x = 0; x < 560; x++) {
      const edge = Math.round(30 + Math.sin(x / 46) * 7 + vnoise(x / 10, 0, 1058) * 10 - (x > 330 ? (x - 330) * 0.18 : 0));
      for (let y = edge; y < 110; y++) {
        const d = y - edge, bed = Math.round(y + vnoise(x / 30, 0, 1059) * 4);
        rock.put(x, y, d < 1 ? 0xf6ecd6 : d < 3 ? 0xa48c70 : d < 5 ? 0xc4ae90 : bed % 13 === 0 ? 0xc8b698 : bed % 13 === 1 && h2(x, 1061) > 0.3 ? 0xf0e4cc : mixc(0xe4d6b8, 0xd4c2a2, clamp(d / 80, 0, 1)));
      }
    }
    // the swarm: a brown cloud, thin at its edges, that the wind drives
    const swarm = k.layer(900, 200);
    for (let x = 0; x < 900; x++) for (let y = 0; y < 200; y++) {
      const fall = clamp((300 - x) / 300, 0, 1), dens = clamp(vnoise(x / 70, y / 30, 1060) * 1.1 - Math.abs(y - 90) / 110 - fall * 0.9 + 0.15, 0, 0.62);
      if (h2(x, y * 5) < dens) swarm.put(x, y, h2(y, x) > 0.8 ? 0x8a7048 : 0x40301e);
    }
    return { hills, valley: valley(false), brown: valley(true), goshen, rock, swarm };
  }
  function scarp(f, s, A, t, v, n) {
    f.camera(0);
    const dark = s.track('dark', n >= 22 ? 1 : n === 21 ? 0.4 : 0, n === 22 ? 5 : 3);
    const cover = s.track('swarmX', n === 14 ? 40 : n === 15 ? -60 : n === 19 ? 620 : n <= 13 ? 700 : 620, n === 19 ? 7 : 6);
    const brown = s.track('brown', n >= 15 && n <= 19 ? 1 : n === 14 ? 0.35 : n >= 21 ? 1 : 0, n === 14 ? 6 : 4);
    if (n >= 21) D.overcast(f);
    else D.shine(f, n === 13 ? 120 : n <= 12 ? 300 : 260, n === 13 ? 66 : 12, { r: 11, halo: 90, veil: n === 14 || n === 15 ? 0.85 : 0, cols: n === 13 ? [0xffc890, 0xf08c5c] : undefined });
    f.layer(A.S.hills, 0.6, { x: -40, y: 0 });
    f.layer(A.S.valley, 1, { x: -20, reveal: 1 - brown, seed: 11 });
    if (brown > 0.01) f.layer(A.S.brown, 1, { x: -20, reveal: brown, seed: 11 });
    if (cover < 600) f.layer(A.S.swarm, 1, { x: Math.round(cover) - 200, y: 20 });
    const lit = s.track('goshenLit', n === 23 ? 1 : n === 22 ? 0.25 : 0, 4);
    if (lit > 0.01) { f.layer(A.S.goshen, 1, { x: -20, reveal: lit, seed: 12 }); f.light(76, 128, 70, 1.1 * lit, 1); f.light(110, 134, 60, 0.9 * lit, 1); }
    f.layer(A.S.rock, 1, { x: -40, y: 160 });
    const at = {};
    if (n <= 21) at.moses = { person: 'moses', x: 322, y: 240, dir: -1, scale: 3, hold: 'staff', look: n === 14 || n === 19 || n === 21 ? 'up' : n === 15 ? 'down' : 'ahead',
      hand: { 13: [9, -12], 18: [6, -22], 19: [6, -20], 21: [5, -24] }[n] ?? null };
    D.drawCast(f, s, A.sMem, at, { moses: 322 }, { wind: n === 13 || n === 14 || n === 19 ? 1 : 0.4, fade: 3 });
    if (n === 21) f.light(322, 200, 70, 0.6, 1);
    A.wind = n === 13 ? 1 : 0; A.fly = s.track('fly', n === 14 || n === 15 ? 1 : n === 19 ? -1 : 0, 2); A.dark = dark;
  }

  D.scene({
    id: 'locusts',
    textArea: 'top',
    verses: {
      '10:1': 'Morning in Pharaoh’s walled garden, seen from under his vine. Moses and Aaron come in at the far gate. I have hardened his heart, that I might show my signs.',
      '10:2': 'They walk in along the pool: that you may tell your son and your son’s son what I have done in Egypt.',
      '10:3': 'Under the vine, Moses speaks to Pharaoh: how long will you refuse to humble yourself before me? Let my people go.',
      '10:4': 'He points east, over the wall: tomorrow I will bring the locusts into your borders.',
      '10:5': 'A breeze stirs the vine. They shall cover the face of the earth, and eat every tree the hail has left.',
      '10:6': 'They shall fill your houses, as your fathers never saw. Moses turns and goes out.',
      '10:7': 'Pharaoh’s servants come to him, one on his knees: let the men go. Do you not yet know that Egypt is destroyed?',
      '10:8': 'Moses and Aaron are brought again. Pharaoh holds out his hand: go, serve the LORD. But who shall go?',
      '10:9': 'Moses opens his hand: our young and our old, our sons and daughters, our flocks and our herds.',
      '10:10': 'Pharaoh lifts his hand: the LORD be with you, if I let your little ones go! Look, evil is before you.',
      '10:11': 'Not so: go, the men only. A guard drives them out of his presence.',
      '10:12': 'Noon on the cliffs of the eastern desert, over the green valley of Egypt. Stretch out your hand over the land for the locusts.',
      '10:13': 'Moses stretches his rod over the valley. An east wind blows all that day and all that night, and the sun goes down red.',
      '10:14': 'In the morning the east wind brings the locusts: a brown cloud pours over the cliff and down into the valley.',
      '10:15': 'They cover the face of the whole earth until the land is darkened, and eat every green thing: the valley goes brown.',
      '10:16': 'The garden crawls with locusts, the trees and the vine stripped. Pharaoh calls Moses and Aaron in haste: I have sinned.',
      '10:17': 'He kneels: forgive my sin only this once, and entreat the LORD to take away this death.',
      '10:18': 'On the cliff Moses spreads his hands to the LORD.',
      '10:19': 'A mighty west wind lifts the locusts and carries them away east, to the Red Sea. Not one remains.',
      '10:20': 'The garden stands bare in the sun. Pharaoh turns away: the LORD has hardened his heart.',
      '10:21': 'On the cliff Moses lifts his hand toward heaven: darkness which may be felt.',
      '10:22': 'A thick darkness comes down over all the land of Egypt for three days.',
      '10:23': 'No one sees another or rises from his place; but far off, the dwellings of Israel have light.',
      '10:24': 'A dim half-light in the stripped garden, one lamp burning. Pharaoh: go, serve the LORD; only leave your flocks and herds.',
      '10:25': 'Moses: you must give us sacrifices and burnt offerings, that we may sacrifice to the LORD our God.',
      '10:26': 'Our cattle shall go with us; not a hoof shall be left behind.',
      '10:27': 'Pharaoh turns his back: the LORD has hardened his heart, and he will not let them go.',
      '10:28': 'He points: get away from me! See my face no more, for the day you see it you shall die.',
      '10:29': 'Moses: you have spoken well. I will see your face no more. He turns and goes out into the dark.',
    },
    quiet: [],

    setup(k) {
      return { G: paintGarden(k), gMem: {}, S: paintScarp(k), sMem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), where === 'garden' ? WALL : VH, 3);
      f.haze = 0.09; f.wash = 0.6;
      (where === 'garden' ? garden : scarp)(f, s, A, t, v, n);
      A.where = where;
    },

    post(f, s, A) {
      const t = s.now;
      if (A.where === 'scarp') {
        // locusts streaming past close by on the wind (10:14-15 west, 10:19 back east)
        if (Math.abs(A.fly) > 0.01) for (let i = 0; i < 500 * Math.abs(A.fly); i++) {
          const sp = 90 + h2(i, 3) * 120, x = A.fly > 0 ? 500 - ((h2(i, 1) * 560 + t * sp) % 560) : (h2(i, 1) * 560 + t * sp) % 560 - 40, y = 60 + h2(i, 2) * 200 + Math.sin(t * 3 + i) * 4;
          const a = y < 90 ? 0.3 : 0.75;
          f.blend(x, y, 0x3a2c1c, a); f.blend(x + 1, y, 0x5a4630, a); if ((t * 20 + i) % 2 < 1) f.blend(x, y - 1, 0xc8b480, a * 0.6);
        }
        if (A.wind) D.haze(f, t, 150, 240, 0xd8b490, 0.22, 0.2);
        // a darkness that can be felt: slow black folds drifting over everything (10:22-23)
        if (A.dark > 0.3) D.particles(t, 0.4, 8, (i, age, u) => f.puff(h2(i, 1) * 520 - 20 + age * 6, 40 + h2(i, 2) * 220, 24 + age * 2, 0.35 * A.dark * Math.sin(u * Math.PI), 0x020204));
      }
    },
  });
})(globalThis.Diorama);
