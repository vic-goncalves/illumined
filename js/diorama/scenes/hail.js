// Exodus 9. Let my people go, or the hand of the LORD is on your cattle: a very grievous murrain. The
// LORD severs Israel's cattle from Egypt's, and on the morrow all Egypt's cattle die and not one of
// Israel's. Moses throws the ashes of the furnace toward heaven before Pharaoh, and boils break out on man
// and beast; the magicians cannot stand. Rise early: tomorrow a hail such as Egypt has never seen. Some
// bring their beasts in, some leave them in the field. Moses stretches his rod toward heaven: thunder,
// hail, and fire running along the ground; the barley and the flax are smitten, the trees broken, but not in
// Goshen. Pharaoh: I have sinned. Moses spreads his hands, the storm ceases, and Pharaoh hardens his heart.
// Its own: the storm over the barley. We stand low in the grain, and a slate-violet storm fills two thirds
// of the frame; hail slants down, fire runs along the ground, and the ears in front of us are beaten flat.
// Before it, a pasture seen from above under a sycamore, a domed kiln throwing up its ash, and the fields
// glimpsed between the columns of Pharaoh's porch.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, clamp, mixc, lerp } = D;
  const n_ = (c) => Number(c.split(':')[1]);
  const placeOf = (n) => (n <= 7 ? 'pasture' : n <= 12 ? 'kiln' : n <= 19 ? 'porch' : n <= 26 ? 'field' : n <= 30 ? 'porch' : n <= 33 ? 'field' : 'porch');

  const SKIES = {
    gold: { cols: [0x8cb2d2, 0xb6cadc, 0xdcdcc6, 0xeed8a8, 0xf4d29a], amb: [1.04, 0.98, 0.86] },
    dusk: { cols: [0x56587e, 0x86708c, 0xc48886, 0xe8a682, 0xf2c292], amb: [0.92, 0.8, 0.78] },
    ashen: { cols: [0x8a8e96, 0xa2a2a0, 0xbab6ac, 0xcac2b2, 0xd6cebe], amb: [0.86, 0.86, 0.86] },
    ember: { cols: [0x3c3858, 0x68526e, 0xa66a64, 0xd68a5a, 0xe8a666], amb: [0.88, 0.76, 0.7] },
    ashfall: { cols: [0x4a443e, 0x625850, 0x80746a, 0x988878, 0xa49280], amb: [0.76, 0.7, 0.64] },
    dawn: { cols: [0x7a92b8, 0xa8b4c8, 0xe2ccb6, 0xf4c89e, 0xf8d6a8], amb: [1.0, 0.92, 0.84] },
    heavy: { cols: [0x3a3c4c, 0x585a66, 0x8a8478, 0xc4a678, 0xe6c28a], amb: [0.88, 0.84, 0.78] },
    edge: { cols: [0x2c2c3a, 0x40404e, 0x5c5a5e, 0x8a7e70, 0xb49c7c], amb: [0.72, 0.72, 0.76] },
    storm: { cols: [0x20202c, 0x2c2c3a, 0x3a3a46, 0x48484e, 0x58544e], amb: [0.58, 0.6, 0.7] },
    goshen: { cols: [0x22222e, 0x34343e, 0x56524e, 0xa88a64, 0xeec486], amb: [0.62, 0.62, 0.7] },
    waning: { cols: [0x3a4050, 0x56606c, 0x7a8288, 0x9c9c94, 0xb8b0a0], amb: [0.76, 0.78, 0.82] },
    clear: { cols: [0x6a90be, 0x98b4cc, 0xd6d8c6, 0xf2d8a2, 0xf6c88a], amb: [1.0, 0.94, 0.84] },
    washed: { cols: [0x6c94c4, 0x9cb8d4, 0xd4dcd4, 0xeedcb4, 0xf4d4a0], amb: [1.0, 0.96, 0.9] },
    evening: { cols: [0x5a6090, 0x8a80a0, 0xd6a088, 0xeeb478, 0xf4c080], amb: [0.94, 0.84, 0.76] },
  };
  const skyOf = (n) => (n <= 4 ? 'gold' : n === 5 ? 'dusk' : n <= 7 ? 'ashen' : n <= 10 ? 'ember' : n <= 12 ? 'ashfall' : n <= 19 ? 'dawn'
    : n <= 21 ? 'heavy' : n === 22 ? 'edge' : n <= 25 ? 'storm' : n === 26 ? 'goshen' : n <= 30 ? 'storm' : n <= 32 ? 'waning' : n === 33 ? 'clear' : n === 34 ? 'washed' : 'evening');

  // Lightning: now and then a double flicker. Returns its strength and which bolt it is.
  function lightning(t) {
    const seed = Math.floor(t * 0.9), ph = (t * 0.9) % 1;
    if (h2(seed, 7) < 0.4 || ph > 0.2) return [0, seed];
    return [ph < 0.05 ? 1 : ph > 0.09 && ph < 0.13 ? 0.8 : 0.25, seed];
  }
  function bolt(put, seed, x, y0, y1) {
    let y = y0;
    while (y < y1) { const nx = x + (h2(seed, y) - 0.5) * 18, ny = y + 6; for (let k = 0; k < 6; k++) put(Math.round(lerp(x, nx, k / 6)), Math.round(lerp(y, ny, k / 6))); x = nx; y = ny; }
  }

  // A beast lying dead on its side: the body down on the ground, the head dropped, the legs stiff.
  function fallen(P, kind, x, y, dir, k) {
    const sp = D.SPRITES[kind], rows = sp.frames[0], w = rows[0].length;
    let body = rows.length; while (body > 0 && !/[bc]/.test(rows[body - 1])) body--;
    const S = D.scaled(P.as(kind), x, y, k);
    if (S.shadow) S.shadow(x, y, w * 0.45, 3);
    for (let j = 0; j < body; j++)
      for (let i = 0; i < w; i++) {
        const ch = rows[j][i]; if (ch === '.') continue;
        const drop = i > w * 0.68 ? 2 : 0;
        S.put(x + (dir > 0 ? i - w / 2 : w / 2 - 1 - i), y - body + j + 1 + drop, mixc(sp.pal[ch], 0x8a8478, 0.3));
      }
    for (let l = 0; l < 2; l++) { const bx = x + dir * (-w / 2 + 3 + l * 6); S.put(bx, y + 1, sp.pal.a); S.put(bx + dir, y + 2, sp.pal.a); }
  }

  // A date palm, whole, and the same palm snapped by the hail: the stump left standing and the crown
  // lying beside it on the ground.
  function snapped(k, L) {
    let crown = 0; for (let y = L.h - 1; y >= 0; y--) { let c = 0; for (let x = 0; x < L.w; x++) c += L.mask[y * L.w + x]; if (c > 8) { crown = y; break; } }
    const B = k.layer(L.w + 30, L.h), cut = crown + Math.round((L.h - crown) * 0.35);
    const px = (x, y) => { const i = (y * L.w + x) * 3; return [L.alb[i], L.alb[i + 1], L.alb[i + 2]]; };
    for (let y = cut; y < L.h; y++) for (let x = 0; x < L.w; x++) if (L.mask[y * L.w + x]) B.put(x, y - (y === cut && x % 2 ? -1 : 0), px(x, y));
    for (let y = 0; y < crown + 4; y++) for (let x = 0; x < L.w; x++) if (L.mask[y * L.w + x]) B.put(x + 24, L.h - 2 - Math.round((crown + 4 - y) * 0.42), mixc(px(x, y), 0x8a7a50, 0.35));
    return B;
  }

  // ================================================================ the pasture (9:1-7)
  const PH = 70; // horizon: we look down on it from the dyke
  const canal = (wy) => 468 + (wy - PH) * 0.32 + Math.sin(wy / 26) * 10;
  const canalHalf = (wy) => 1.5 + (wy - PH) * 0.075;
  function paintPasture(k) {
    const far = k.layer(860, 40);
    for (let x = 0; x < 860; x++) { const h = 2 + Math.round(vnoise(x / 26, 0, 911) * 5 + vnoise(x / 5, 1, 912) * 2); for (let y = 0; y < h; y++) far.put(x, 39 - y, y === h - 1 ? 0xa4b4a0 : 0x8c9e8e); }
    for (let i = 0; i < 46; i++) {
      const x = h2(i, 913) * 860, h = 8 + h2(i, 914) * 10;
      far.line(x, 39, x + 1, 39 - h, 0x7e8c84, 1);
      for (let a = 0; a < 6; a++) { const ang = -Math.PI + a * (Math.PI / 5); for (let r = 1; r < 5; r++) far.put(x + 1 + Math.cos(ang) * r, 39 - h + Math.sin(ang) * r * 0.6 + r * 0.3, 0x86988a); }
    }
    const land = k.layer(800, 270);
    D.paintLand(land, {
      top: 0, line: PH, seed: 914, cols: [0xc4cca4, 0xaebe8a, 0x94ae72, 0x7c9e60, 0x668c50, 0x527a44],
      marks: [['grass', 7, [0xb4cc84, 0x7a9c58, 0x4a6a3a]]],
      over: (x, wy, p) => {
        const d = Math.abs(x - 40 - canal(wy)), hw = canalHalf(wy);
        if (d < hw) return wy % 9 === 0 && h2(x, wy) > 0.5 ? 0xd8e6ec : mixc(0xa8c6d6, 0x5e88aa, p);
        if (d < hw + 1 + p * 3) return d < hw + 1 ? 0x6a5a40 : 0x8a7a54;
        return null;
      },
    });
    const dyke = k.layer(900, 54);
    for (let x = 0; x < 900; x++) {
      const top = Math.round(24 + Math.sin(x / 47) * 4 + vnoise(x / 9, 0, 915) * 6);
      for (let y = top; y < 54; y++) dyke.put(x, y, y - top < 2 ? 0x8a9a5a : vnoise(x / 4, y / 3, 916) > 0.64 ? 0x6a5640 : y - top < 7 ? 0x7a6a48 : 0x5a4836);
      if (h2(x, 917) > 0.78) for (let j = 0; j < 3 + h2(x, 918) * 7; j++) dyke.put(x + (j > 3 ? (h2(x, 919) > 0.5 ? 1 : -1) : 0), top - j, j > 4 ? 0xa4bc6c : 0x6e8a4a);
    }
    // a sycamore fig over the top left: its trunk on the dyke, its crown the roof of the view
    const syc = k.layer(330, 250);
    for (let y = 50; y < 250; y++) { const cx = 24 + (250 - y) * 0.07, w = 13 + (y - 50) * 0.05; for (let d = -w / 2; d <= w / 2; d++) syc.put(cx + d, y, d < -w * 0.22 ? 0xb4ac8c : d < w * 0.25 ? ((y + Math.round(d * 2)) % 11 < 2 ? 0x7a7258 : 0x948c6e) : 0x645e4c); }
    syc.line(34, 120, 130, 46, 0x847c62, 5); syc.line(30, 96, 230, 28, 0x847c62, 4); syc.line(130, 46, 200, 56, 0x847c62, 3);
    for (let i = 0; i < 110; i++) {
      const u = Math.pow(h2(i, 920), 0.75), cx = u * 320, cy = 4 + h2(i, 921) * 84 * (1 - u * 0.7), r = 11 + h2(i, 922) * 15;
      syc.ellipse(cx, cy, r, r * 0.68, (x, y) => { const v = ((x - cx) - (y - cy)) / r * 0.45 + vnoise(x / 3, y / 3, 923) * 0.9; return v > 0.78 ? 0x94b070 : v > 0.48 ? 0x6e8e52 : v > 0.18 ? 0x506e42 : 0x3a5436; });
    }
    for (let i = 0; i < 30; i++) syc.put(h2(i, 924) * 250, 30 + h2(i, 925) * 40, 0xc8a050); // figs on the boughs
    const herd = [
      ...[[66, 216], [86, 226], [104, 212], [124, 232]].map(([x, y], i) => ({ k: 'sheep', x, y, s: 2, dir: i % 2 ? 1 : -1, eg: 1 })),
      { k: 'ox', x: 150, y: 150, s: 1, dir: 1, eg: 1 }, { k: 'calf', x: 166, y: 156, s: 1, dir: -1, eg: 1 }, { k: 'ox', x: 186, y: 146, s: 1, dir: -1, eg: 1 }, { k: 'ox', x: 200, y: 158, s: 1, dir: 1, eg: 1 },
      { k: 'ox', x: 290, y: 212, s: 3, dir: -1, eg: 1 }, { k: 'ox', x: 344, y: 232, s: 3, dir: 1, eg: 1 }, { k: 'ox', x: 104, y: 176, s: 2, dir: 1, eg: 1 },
      { k: 'ox', x: 236, y: 122, s: 1, dir: -1, eg: 1 }, { k: 'ox', x: 262, y: 128, s: 1, dir: 1, eg: 1 }, { k: 'sheep', x: 420, y: 150, s: 1, dir: 1, eg: 1 }, { k: 'sheep', x: 432, y: 156, s: 1, dir: -1, eg: 1 },
      { k: 'donkey', x: 326, y: 122, s: 1, dir: -1, eg: 1 }, { k: 'donkey', x: 346, y: 126, s: 1, dir: 1, eg: 1 },
      { k: 'camel', x: 392, y: 104, s: 1, dir: -1, eg: 1 }, { k: 'camel', x: 414, y: 108, s: 1, dir: -1, eg: 1 },
      { k: 'donkey', x: 546, y: 112, s: 1, dir: 1 }, { k: 'ox', x: 562, y: 136, s: 1, dir: -1 }, { k: 'ox', x: 580, y: 142, s: 1, dir: 1 }, { k: 'camel', x: 664, y: 100, s: 1, dir: -1 },
      ...[[618, 200], [640, 214], [664, 204], [684, 222]].map(([x, y], i) => ({ k: 'sheep', x, y, s: 2, dir: i % 2 ? 1 : -1 })),
    ].sort((a, b) => a.y - b.y);
    return { far, land, dyke, syc, herd };
  }
  const PCAM = [0, 0, 40, 240, 120, 0, 230];
  function pasture(f, s, A, t, v, n) {
    const cam = s.track('pcam', PCAM[n - 1], n === 4 || n === 7 ? 5 : 3);
    f.camera(cam);
    if (n >= 6) D.overcast(f);
    else D.shine(f, n === 5 ? 452 : 520, n === 5 ? 58 : 20, { r: n === 5 ? 12 : 14, halo: 90, veil: n === 5 ? 0.25 : 0, cols: n === 5 ? [0xffc890, 0xf08c5c] : undefined });
    f.layer(A.P.far, 0.5, { x: -40, y: PH - 39 });
    f.layer(A.P.land, 1, { x: -40 });
    const dead = s.track('dead', n >= 6 ? 1 : 0, 2.5), alive = 1 - dead, Pl = f.at(1, { reveal: alive }), Pd = f.at(1, { reveal: dead });
    for (const a of A.P.herd) {
      if (a.eg && dead > 0.01) fallen(Pd, a.k, a.x, a.y, a.dir, a.s);
      if (a.eg && alive < 0.01) continue;
      const Pa = a.eg ? Pl : f.at(1), lift = n === 3 && a.eg, graze = !lift && D.SPRITES[a.k].graze && (t * 0.25 + h2(a.x, 3) * 9) % 6 < 3.8;
      D.creature(D.scaled(Pa, a.x, a.y, a.s), a.k, a.x, a.y, { dir: a.dir, pose: graze ? 'graze' : undefined, frame: 0 });
      if (a.k === 'ox' && a.s === 1 && (!a.eg || n <= 5)) D.bird(a.eg ? Pl : f.at(1), a.x - a.dir * 2, a.y - 8, { perched: true, color: 0xf4f2e8, dir: a.dir });
    }
    // egrets coming in over the pasture (9:2)
    if (n === 2) for (let i = 0; i < 5; i++) { const x = -20 + (v * 26 + i * 17) % 260, y = 96 + i * 7 + Math.sin(v * 2 + i) * 3; D.bird(f.at(1), x + cam * 0.2, y, { frame: t * 5 + i, color: 0xf4f2e8 }); }
    const at = {};
    if (n <= 5) at.herdsman = { person: 'egyptian', x: 196, y: 186, dir: -1, scale: 2, hold: 'staff', look: n === 3 ? 'up' : 'ahead' };
    if (n >= 6) at.herdsman = { person: 'egyptian', x: 318, y: 224, dir: -1, scale: 2, pose: 'kneel', look: 'down' };
    if (n === 7) at.messenger = { person: 'egyptian', cloth: [0xf4f0e4, 0x4a6a9a, 0x2e4a72], x: 446, y: 210, dir: 1, scale: 2, hand: v > 1.5 ? [8, -12] : null };
    at.shepherd = { person: 'amram', x: 640, y: 246, dir: -1, scale: 2, hold: 'staff', pose: n === 5 ? 'sit' : 'stand', look: n === 7 ? 'ahead' : 'down' };
    D.drawCast(f, s, A.pMem, at, { herdsman: 196, messenger: 446, shepherd: 640 }, { walk: () => ({ pace: 30, max: 3 }), wind: 0.3 });
    f.layer(A.P.syc, 1.3, { x: -40 });
    f.layer(A.P.dyke, 1.25, { x: -50, y: 270 - 54 });
    A.shade = s.track('shade', n >= 3 && n <= 5 ? 1 : 0, 3);
    A.cam = cam;
  }

  // ================================================================ the kiln (9:8-12)
  const KH = 160;
  function paintKiln(k) {
    const back = k.layer(480, 270);
    D.paintLand(back, { top: 0, line: KH, seed: 931, cols: [0xc8a888, 0xb89474, 0xa47e60, 0x8e6a50, 0x76563e], marks: [['clod', 12, [0xd8bc98, 0x9a7a5a, 0x6a5038]]] });
    for (let x = 210; x < 480; x++) { const top = 140 - (x > 300 && x < 330 ? 8 : 0) - (x > 420 && x < 440 ? 6 : 0) + Math.round(vnoise(x / 40, 0, 932) * 3); for (let y = top; y < KH + 2; y++) back.put(x, y, y === top ? 0xd8bc98 : (y + (x % 9 === 0 ? 1 : 0)) % 4 === 0 ? 0x9a7e64 : 0xb4987a); }
    // stacks of new bricks drying in the yard
    for (let i = 0; i < 9; i++) {
      const bx = 236 + i * 26 + (i % 2) * 8, by = 186 + (i % 3) * 7, rows = 3 + (i % 3);
      for (let r = 0; r < rows; r++) for (let c = 0; c < 4 - (r % 2); c++) back.rect(bx + c * 5 + (r % 2) * 2, by - r * 3, 4, 2, r === rows - 1 ? 0xd8a47a : c % 2 ? 0xa86a48 : 0xb87a54);
    }
    // the kiln: a dome of fired brick, its arched mouth full of fire
    const kiln = k.layer(240, 210), cx = 120, base = 209;
    for (let y = 0; y <= base; y++) {
      const u = (base - y) / 180; if (u > 1) continue;
      const half = 112 * Math.sqrt(Math.max(0, 1 - u * u * u)) - (u > 0.94 ? 12 : 0);
      for (let x = Math.round(cx - half); x <= cx + half; x++) {
        const across = (x - cx) / Math.max(half, 1), row = Math.floor((base - y) / 4), off = (row % 2) * 4;
        const lit = across * 0.62 + (1 - u) * 0.15 + vnoise(x / 6, y / 4, 933) * 0.14;
        let c = lit > 0.55 ? 0xc8805a : lit > 0.25 ? 0xa86448 : lit > -0.1 ? 0x8a4e3a : 0x663a2e;
        if ((base - y) % 4 === 3 || (x + off) % 8 === 7) c = mixc(c, 0x3a2420, 0.45);
        if (u > 0.9 && Math.abs(x - cx) < 9) c = 0x2a1a18;
        kiln.put(x, y, c);
      }
    }
    for (let y = base - 46; y <= base; y++) { const dy = base - y, half = dy < 30 ? 22 : 22 * Math.sqrt(Math.max(0, 1 - ((dy - 30) / 16) ** 2)); for (let x = cx - half; x <= cx + half; x++) { const g = 1 - dy / 46; kiln.glow(x, y, g > 0.6 ? [1, 0.78, 0.4] : g > 0.3 ? [0.96, 0.5, 0.2] : [0.6, 0.22, 0.12], 0.9 + g * 0.4); } }
    for (let x = cx - 26; x <= cx + 26; x++) for (let y = base - 2; y <= base; y++) kiln.put(x, y, 0x4a2e26);
    // the heap of ashes raked out beside the mouth
    kiln.ellipse(cx - 46, base - 1, 24, 9, (x, y) => (vnoise(x / 3, y / 2, 934) > 0.55 ? 0xb8b0a8 : y < base - 5 ? 0x9a9088 : 0x7a7068));
    return { back, kiln };
  }
  function kilnPlace(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 470, 126, { r: 12, halo: 70, veil: s.track('veil', n >= 11 ? 0.9 : 0.25, 4), cols: [0xffc890, 0xe87850] });
    f.layer(A.K.back, 1);
    f.layer(A.K.kiln, 1, { x: 20, y: 20 });
    D.fire(f.at(1).as('fire'), t, 140, 226, 16, 18, 1);
    f.light(140, 214, 120, 0.9, 1);
    const at = {
      moses: { person: 'moses', x: n === 8 ? 186 : 176, y: 240, dir: -1, scale: 2, hold: n === 10 || n === 11 ? null : 'staff', look: n === 10 ? 'up' : n === 8 ? 'ahead' : 'ahead',
        pose: n === 9 ? 'kneel' : 'stand', hand: n === 9 ? [8, 6] : n === 10 ? (v < 0.9 ? [6, -8] : [5, -24]) : null },
      aaron: { person: 'aaron', x: 214, y: 246, dir: -1, scale: 2, look: n === 10 ? 'up' : 'ahead', hand: n === 9 ? [7, -4] : null, hold: n >= 9 ? 'staff' : null },
      pharaoh: { person: 'newking', x: n === 12 ? 442 : 404, y: 244, dir: n === 12 ? 1 : -1, scale: 2, look: n === 11 ? 'down' : 'ahead', hand: n === 8 ? [7, -12] : null },
      fan: { person: 'egyptwoman', x: n === 12 ? 456 : 438, y: 236, dir: n === 12 ? 1 : -1, scale: 2, hand: [3, -22] },
    };
    if (n === 12) at.moses.look = 'ahead';
    for (let i = 0; i < 2; i++) at[`mg${i}`] = { person: 'egyptian', cloth: [0xf8f4ea, 0x3a3a3a, 0x222222], x: 318 + i * 30, y: 238 + i * 8, dir: n >= 11 ? 1 : -1, scale: 2,
      pose: n >= 11 ? 'kneel' : 'stand', look: n >= 11 ? 'down' : 'ahead', hand: n >= 11 ? [3, -14] : n === 10 ? [8, -14] : null };
    const where = D.drawCast(f, s, A.kMem, at, { moses: 186, aaron: 214, pharaoh: 404, fan: 438, mg0: 318, mg1: 348 }, { walk: () => ({ pace: 28, max: 4 }), wind: 0.2 });
    // the boils (9:11): red blains on the magicians' faces and arms
    const boils = s.p('9:11', 3);
    if (boils > 0.01) for (const key of ['mg0', 'mg1', 'fan']) { const w = where[key]; if (!w) continue; const P = f.at(1).as('boils'); for (let i = 0; i < 9 * boils; i++) { const dx = Math.round((h2(i, key.length) - 0.5) * 10), dy = -10 - Math.round(h2(i, key.length + 3) * (key === 'fan' ? 38 : 26)); P.rect(w.x + dx, w.y + dy, 2, 2, i % 3 ? 0xc84a3a : 0xe8846a); } }
    const hands = where.moses;
    A.ashFrom = hands ? [hands.x - 8, hands.y - 50] : [170, 190];
    A.ash = s.track('ash', n === 10 && v > 0.9 ? 1 : 0, n === 10 ? 0.8 : 3);
    A.ashVeil = s.track('ashVeil', n >= 10 ? (n === 10 ? 0.5 : 1) : 0, 5);
  }

  // ================================================================ Pharaoh's porch (9:13-19, 27-30, 34-35)
  const OH = 160, FLOOR = 196;
  function paintPorch(k) {
    const out = k.layer(480, 140);
    D.paintLand(out, { top: OH - 30, line: OH, seed: 941, cols: [0xb0b49a, 0x9eac80, 0x8ca06c, 0x7a945c], marks: [['grass', 10, [0xb8c888, 0x86a060, 0x5a7a44]]] });
    for (let x = 0; x < 480; x++) for (let y = 1; y < 3; y++) out.put(x, 30 + y, 0xb8c4c8); // the river
    for (let i = 0; i < 24; i++) { const x = h2(i, 942) * 480, h = 10 + h2(i, 943) * 8; out.line(x, 30, x + 1, 30 - h, 0x6a7466, 1); for (let a = 0; a < 6; a++) { const ang = -Math.PI + a * (Math.PI / 5); for (let r = 1; r < 6; r++) out.put(x + 1 + Math.cos(ang) * r, 30 - h + Math.sin(ang) * r * 0.6 + r * 0.35, 0x5e7462); } }
    const L = k.layer(480, 270);
    // the ceiling, painted with stars, and the architrave
    for (let y = 0; y < 58; y++) for (let x = 0; x < 480; x++) L.put(x, y, y < 44 ? (y % 22 === 0 ? 0x2a344e : 0x1c2440) : y < 48 ? 0x8a3a2e : y < 52 ? 0xc8a050 : y < 56 ? 0x2e4a7a : 0x6a5040);
    for (let i = 0; i < 40; i++) { const x = 6 + (i % 20) * 24 + (Math.floor(i / 20) % 2) * 12, y = 9 + Math.floor(i / 20) * 22; for (const [dx, dy] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) L.put(x + dx, y + dy, 0x9a8448); }
    // the parapet of the terrace beyond
    for (let y = 178; y < FLOOR; y++) for (let x = 0; x < 480; x++) L.put(x, y, y < 180 ? 0xece0c4 : y < 182 ? 0xb8a888 : (x % 16 === 0 ? 0xa89878 : 0xd2c4a6));
    // three papyrus-bundle columns, lit from outside on their far edges
    for (const [cx, hw] of [[22, 22], [240, 18], [458, 22]]) {
      for (let y = 56; y < FLOOR + 4; y++) {
        const bud = y < 80 ? Math.sin(((y - 56) / 24) * Math.PI) * 6 : 0, w = hw + bud - (y > FLOOR - 4 ? -3 : 0);
        for (let d = -w; d <= w; d++) {
          const a = d / w, band = (y > 82 && y < 96) ? ((y - 82) % 5 < 2 ? 0x2e5a8a : (y - 82) % 5 < 4 ? 0x9a3a2e : 0xd8b050) : null;
          let c = Math.abs(a) > 0.82 ? 0x8a7a64 : a < -0.4 ? 0x6a5c4e : a < 0.3 ? 0x5a4e44 : 0x4a4040;
          if (band) c = mixc(band, 0x2a2420, 0.45);
          if (y >= 96 && Math.round(d) % 7 === 0) c = mixc(c, 0x2a2420, 0.4);
          L.put(cx + d, y, c);
        }
      }
    }
    // the painted floor: a marsh pool with papyrus and fish, in plaster
    for (let y = FLOOR; y < 270; y++) for (let x = 0; x < 480; x++) {
      const p = (y - FLOOR) / 74, inPool = x > 130 && x < 350 && y > 214 && y < 256;
      let c = y < FLOOR + 3 ? 0xa89474 : (y - FLOOR) % 18 === 9 && !inPool ? 0xc0ac8a : 0xd6c8ac;
      if (inPool) c = (x + y * 2) % 14 < 2 && (y % 6 === 0) ? 0x8ab4c8 : 0x4e7c9a;
      if ((x === 130 || x === 350) && y > 214 && y < 256) c = 0x3a6a4e;
      if (!inPool && x > 124 && x < 356 && y > 210 && y < 260 && (x % 5 === 0) && h2(x, 944) > 0.3 && (y > 252 || y < 216)) c = 0x5a8a4a;
      L.put(x, y, mixc(c, 0x2a2420, 0.12 * (1 - p)));
    }
    for (let i = 0; i < 5; i++) { const fx = 160 + i * 40, fy = 226 + (i % 3) * 9; L.ellipse(fx, fy, 5, 2, 0xc8a050); L.put(fx - 6, fy, 0xc8a050); L.put(fx + 3, fy - 1, 0x2a2420); }
    // the dais, three steps up
    for (let st = 0; st < 3; st++) L.rect(330 + st * 10, 248 - st * 4, 160, 4, st === 2 ? 0xe8dcc0 : st === 1 ? 0xcabc9c : 0xb0a080);
    return { out, L };
  }
  function porch(f, s, A, t, v, n) {
    f.camera(0);
    const storm = s.track('pstorm', n >= 27 && n <= 30 ? 1 : 0, 3);
    if (storm > 0.5) D.overcast(f); else D.shine(f, n >= 34 ? 150 : 330, n === 35 ? 140 : 112, { r: 9, halo: 60, veil: n >= 18 && n <= 19 ? 0.3 : 0 });
    const P = f.at(0, { shadow: false });
    // the first bank of cloud low in the west (9:18-19): tomorrow about this time
    const bank = s.track('bank', n === 18 || n === 19 ? 1 : 0, 4);
    if (bank > 0.01) for (let x = 0; x < 480; x++) { const h = (vnoise(x / 22, 0, 945) * 10 + 4) * bank; for (let y = 0; y < h; y++) P.put(x, OH - y, y > h - 2 ? 0x8a8494 : 0x5c5a6c); }
    f.layer(A.R.out, 1, { y: OH - 30 });
    if (storm > 0.01) {
      const [fl, seed] = lightning(t);
      for (let i = 0; i < 260 * storm; i++) { const x = (h2(i, 1) * 520 + t * 40) % 500 - 10, y = 58 + (h2(i, 2) * 140 + t * (160 + h2(i, 3) * 60)) % 140; P.put(x, y, 0xe8eef4); P.put(x - 0.5, y - 1, 0xc4ccd8); }
      if (fl > 0.5 && storm > 0.8) bolt((x, y) => P.glow(x, y, [0.9, 0.92, 1], 1.4), seed, 80 + h2(seed, 9) * 320, 58, OH);
      A.flash = fl * storm;
    } else A.flash = 0;
    f.layer(A.R.L, 1);
    const at = {};
    const inMoses = (n >= 13 && n <= 19) || (n >= 27 && n <= 30);
    if (inMoses) {
      at.moses = { person: 'moses', x: n === 30 && v > 2.5 ? 60 : 150, y: 254, dir: n === 30 && v > 2.5 ? -1 : 1, scale: 3, hold: 'staff', look: n === 18 || n === 29 ? 'up' : 'ahead',
        hand: { 14: [8, -14], 15: [6, -22], 17: [9, -12], 18: [5, -24], 19: [9, -6], 28: null, 29: [6, -24], 30: v < 2.5 ? [9, -12] : null }[n] ?? null };
      at.aaron = { person: 'aaron', x: n === 30 && v > 2.5 ? 30 : 106, y: 260, dir: n === 30 && v > 2.5 ? -1 : 1, scale: 3, look: n === 18 ? 'up' : 'ahead' };
    }
    const bowed = n >= 27 && n <= 30;
    at.pharaoh = { person: 'newking', x: bowed ? 352 : 384, y: bowed ? 248 : 238, dir: n === 35 ? 1 : -1, scale: 3, look: bowed && n !== 28 ? 'down' : n === 16 ? 'up' : 'ahead',
      hand: n === 16 ? [4, -16] : n === 27 ? [3, -14] : n === 28 ? [9, -10] : n === 34 ? [8, -14] : null };
    at.fan = { person: 'egyptwoman', x: 436, y: 236, dir: -1, scale: 3, hand: [3, -22] };
    at.servant = { person: 'egyptian', x: n === 19 && v > 1.5 ? -30 : 292, y: 246, dir: n === 19 && v > 1.5 ? -1 : 1, scale: 3, look: n === 19 ? 'ahead' : 'down' };
    if (n >= 20 && n <= 30) delete at.servant;
    if (n >= 34) at.servant.x = 290;
    D.drawCast(f, s, A.rMem, at, { moses: -30, aaron: -50, pharaoh: 384, fan: 436, servant: 292 }, { walk: (key) => ({ pace: key === 'servant' ? 60 : 36, max: 3 }), wind: 0 });
    A.storm = storm;
  }

  // ================================================================ the field (9:20-26, 31-33)
  const FH = 172, FW = 660, VX = 300, VY = 150, GOSHEN = 450; // Goshen's edge in the far layer
  function paintBarley(L, count, tall, seed, flat) {
    for (let i = 0; i < count; i++) {
      const x0 = h2(i, seed) * 530, h = tall * (0.7 + h2(i, seed + 1) * 0.3), lean = (h2(i, seed + 2) - 0.4) * 8;
      const gold = h2(i, seed + 3) > 0.5, cs = gold ? [0xf0dc98, 0xd8bc6a, 0xb09448, 0x7a8a4a] : [0xd8dc94, 0xb8c070, 0x8ea052, 0x6a7c44];
      if (flat) { // snapped low and laid over, the ears on the ground
        const bh = 8 + h2(i, seed + 4) * h * 0.3, dir = h2(i, seed + 5) > 0.3 ? 1 : -1, len = h * 0.45, drop = 0.12 + h2(i, seed + 6) * 0.25;
        for (let j = 0; j < bh; j++) L.put(x0, L.h - 1 - j, cs[3]);
        for (let j = 0; j < len; j++) L.put(x0 + dir * j, L.h - 1 - bh + j * drop, mixc(cs[3], 0x8a7a5a, 0.3));
        const ex = x0 + dir * len, ey = L.h - 1 - bh + len * drop;
        for (let j = 0; j < 8; j++) { L.put(ex + dir * j, ey + j * 0.3, mixc(j % 2 ? cs[1] : cs[0], 0x9a8a6a, 0.35)); L.put(ex + dir * j, ey + j * 0.3 - 1, mixc(cs[2], 0x9a8a6a, 0.35)); }
        if (i % 2) L.put(x0 + (h2(i, seed + 7) - 0.5) * 20, L.h - 1 - h2(i, seed + 8) * 10, 0xe8eef4);
        continue;
      }
      for (let j = 0; j < h; j++) { const u = j / h; L.put(x0 + lean * u * u, L.h - 1 - j, j < h * 0.4 ? cs[3] : cs[2]); }
      const tx = x0 + lean, ty = L.h - 1 - h;
      for (let j = 0; j < 9; j++) { const x = tx + lean * 0.12 * j, y = ty - j + (j > 6 ? (j - 6) * 0.5 : 0); L.put(x, y, j % 2 ? cs[1] : cs[0]); L.put(x + 1, y, cs[2]); if (j % 2) { L.put(x - 1, y - 2, cs[0]); L.put(x + 2, y - 2, cs[0]); } }
    }
  }
  function paintField(k) {
    // the storm: a shelf of cloud, lumpy underneath, its leading edge to the right
    const storm = k.layer(1000, 132);
    for (let x = 0; x < 1000; x++) {
      const edge = 900 + vnoise(0, x / 30, 951) * 40, base = 100 + vnoise(x / 70, 0, 952) * 16 - Math.abs(Math.sin(x / 8)) * 4;
      if (x > edge) continue;
      const start = Math.round(Math.pow(clamp((x - (edge - 220)) / 220, 0, 1), 1.5) * 86 + vnoise(x / 14, 3, 958) * 8);
      for (let y = start; y < base; y++) {
        const d = base - y + D.bayer(x, y) * 3, roll = vnoise(x / 90, y / 7, 953);
        storm.put(x, y, d < 2 ? 0x7a788c : d < 8 ? 0x5c5a70 : d < 18 ? 0x4a4a5e : y - start < 3 ? 0x56566a : roll > 0.62 ? 0x404054 : 0x36364a);
      }
    }
    const far = k.layer(820, 34);
    for (let x = 0; x < 820; x++) { const h = 2 + Math.round(vnoise(x / 18, 0, 954) * 5); for (let y = 0; y < h; y++) far.put(x, 33 - y, x > GOSHEN ? 0x8aa070 : 0x6e7a70); }
    for (let i = 0; i < 40; i++) { const x = h2(i, 955) * 820, h = 9 + h2(i, 956) * 9; far.line(x, 33, x + 1, 33 - h, 0x5e665e, 1); for (let a = 0; a < 6; a++) { const ang = -Math.PI + a * (Math.PI / 5); for (let r = 1; r < 5; r++) far.put(x + 1 + Math.cos(ang) * r, 33 - h + Math.sin(ang) * r * 0.6 + r * 0.35, x > GOSHEN ? 0x6a8a58 : 0x56645a); } }
    for (let x = 70; x < 210; x++) { const pyl = (x > 110 && x < 126) || (x > 150 && x < 166); const h = pyl ? 20 : 12; for (let y = 0; y < h; y++) far.put(x, 33 - y, x % 23 === 0 ? 0xb8ae9c : y > h - 2 ? 0xe4dccc : 0xccc2b0); } // Pharaoh's city
    for (let i = 0; i < 5; i++) D.paintHouse(far, GOSHEN + 26 + i * 22, 33, { w: 14, h: 8, side: 3, cols: [0xe0d0b0, 0xccb898, 0xa89478, 0x7a6a58], beams: false }); // Goshen, far off
    const land = k.layer(FW + 60, 270);
    const strip = (x, wy) => { const u = (x - 30 - VX) / (wy - VY); return Math.floor(u * 2.4 + 20); };
    D.paintLand(land, {
      top: 0, line: FH, seed: 957, cols: [0xa8a880, 0x9c9e70, 0x8c9460, 0x7c8854, 0x6c7a48],
      over: (x, wy, p) => {
        const sIx = strip(x, wy), u = (x - 30 - VX) / (wy - VY) * 2.4 + 20, frac = u - Math.floor(u);
        if (frac < 0.05 + p * 0.02) return 0x9a7e5a; // a dyke between plots
        const kind = [0, 1, 0, 2, 0, 1, 2, 0][((sIx % 8) + 8) % 8];
        const r = vnoise(x / 1.6, wy / 1.1, 959 + sIx);
        if (kind === 0) return r > 0.7 ? 0xf0dc98 : r > 0.4 ? 0xd2bc6c : 0xb4a058; // barley in the ear
        if (kind === 1) return r > 0.8 ? 0x8aa8d8 : r > 0.45 ? 0x8a9c6a : 0x6e8458; // flax, its bolls and last blue flowers
        return r > 0.6 ? 0x8cc064 : 0x6ea04e; // wheat, young and green
      },
    });
    const hail = k.layer(FW + 60, 270);
    for (let y = FH + 2; y < 270; y++) for (let x = 0; x < hail.w; x++) if (h2(x, y * 3) > 0.9 - (y - FH) * 0.0012) hail.put(x, y, h2(x, y) > 0.5 ? 0xf0f4f8 : 0xc8d0dc);
    const palm = D.paintPlant(k, 'date', 961, 0.62), palm2 = D.paintPlant(k, 'date', 962, 0.8);
    const fore = k.layer(900, 58), foreFlat = k.layer(900, 58), wheat = k.layer(900, 58);
    paintBarley(fore, 420, 52, 963); paintBarley(foreFlat, 420, 52, 963, true);
    for (let i = 0; i < 700; i++) { const x = h2(i, 966) * 900, h = 16 + Math.round(vnoise(x / 4, 0, 964) * 20), lean = (h2(i, 965) - 0.5) * 1.6; for (let j = 0; j < h; j++) { const px = x + lean * j * j / h; wheat.put(px, 57 - j, j > h - 5 ? 0xc4e890 : i % 3 === 0 ? 0x4e8238 : 0x74a850); if (j < h * 0.6) wheat.put(px + 1, 57 - j, 0x5a9040); } }
    return { storm, far, land, hail, palm, palm2, palmB: snapped(k, palm), palm2B: snapped(k, palm2), fore, foreFlat, wheat };
  }
  const FCAM = { 20: 150, 21: 0, 22: 60, 23: 60, 24: 60, 25: 20, 26: 170, 31: 20, 32: 170, 33: 70 };
  function field(f, s, A, t, v, n) {
    const cam = s.track('fcam', FCAM[n], n === 26 || n === 32 ? 4 : 3);
    f.camera(cam);
    const stormOn = n >= 23 && n <= 26, wane = n === 31 || n === 32, cleared = n === 33;
    const front = s.track('front', n <= 20 ? -700 : n === 21 ? -640 : n === 22 ? -300 : n === 26 ? -560 : cleared ? -980 : -80, n === 22 ? 6 : 4);
    const hailK = s.track('hail', stormOn ? 1 : wane ? 0.3 : 0, stormOn ? 2 : 3), fireK = s.track('fire', stormOn && n !== 26 ? 1 : 0, 2);
    const smitten = s.track('smitten', n >= 25 ? 1 : 0, n === 25 ? 4 : 1), cover = s.track('cover', n >= 24 && n <= 32 ? (n === 24 ? 0.6 : 1) : 0, 4);
    if (cleared) D.shine(f, 380, 110, { r: 12, halo: 90, veil: 0.2 }); else if (n <= 21) D.shine(f, 420, 128, { r: 10, halo: 60, veil: 0.5 }); else D.overcast(f);
    const [fl, seed] = lightning(t);
    A.flash = n >= 23 && n <= 26 ? fl : 0; A.boltSeed = seed;
    f.layer(A.F.far, 0.4, { x: -40, y: FH - 33 });
    f.layer(A.F.storm, 0.15, { x: Math.round(front), reveal: s.track('lift', cleared ? 0 : 1, 4), seed: 6 });
    f.layer(A.F.land, 1, { x: -30 });
    if (cover > 0.01) f.layer(A.F.hail, 1, { x: -30, reveal: cover, seed: 5 });
    const P = f.at(1);
    // palms: whole, then snapped (9:25)
    D.place(f, A.F.palm, 600, 182);
    for (const [L, B, x, y] of [[A.F.palm, A.F.palmB, 96, 186], [A.F.palm2, A.F.palm2B, 352, 194]]) {
      if (smitten < 0.99) D.place(f, L, x, y, { reveal: 1 - smitten, seed: 8 });
      if (smitten > 0.01) f.layer(B, 1, { x: Math.round(x - L.w / 2), y: Math.round(y - B.h + 1), reveal: smitten, seed: 9 });
    }
    // the farmstead whose master feared the word (9:20)
    f.layer(A.F.farm, 1, { x: 0 });
    // oxen: driven into the byre (9:20); left in the field (9:21) and struck down (9:25)
    const inside = s.track('herdIn', n > 20 || (n === 20 && v > 1) ? 1 : 0, 6);
    for (let i = 0; i < 3; i++) {
      const x = lerp(330 + i * 18, 470, clamp(inside * 1.25 - i * 0.12, 0, 1)), y = lerp(204 + (i % 2) * 6, 200, inside), gone = clamp((x - 450) / 18, 0, 1);
      if (gone < 0.99) D.creature(f.at(1, { reveal: 1 - gone }), 'ox', Math.round(x), Math.round(y), { dir: inside > 0.02 && inside < 0.98 ? 1 : -1, frame: inside > 0.02 && inside < 0.98 ? t * 4 + i : 0, pose: inside < 0.02 ? 'graze' : undefined });
    }
    for (let i = 0; i < 3; i++) {
      const x = 150 + i * 26, y = 204 + (i % 2) * 8, dir = i % 2 ? 1 : -1;
      if (smitten < 0.99) D.creature(D.scaled(f.at(1, { reveal: 1 - smitten }), x, y, 1), 'ox', x, y, { dir, pose: (t * 0.3 + i) % 5 < 3 && n < 23 ? 'graze' : undefined, frame: 0 });
      if (smitten > 0.01) fallen(f.at(1, { reveal: smitten }), 'ox', x, y, dir, 1);
    }
    const at = {};
    if (n === 20) at.drover = { person: 'egyptian', x: lerp(330, 446, clamp(inside * 1.2, 0, 1)), y: 210, dir: 1, hold: 'staff', scale: 2 };
    if (n >= 21) at.idler = { person: 'egyptian', x: 230, y: 210, dir: -1, scale: 2, pose: n <= 22 ? 'sit' : n >= 25 ? 'lie' : 'stand', look: n >= 22 ? 'up' : 'down' };
    if (n >= 22 && n <= 33 && n !== 31 && n !== 32) at.moses = { person: 'moses', x: 268, y: 222, dir: -1, scale: 2, hold: 'staff', look: 'up',
      hand: n === 22 ? [8, -12] : n === 23 || n === 24 ? [5, -24] : n === 33 ? [6, -22] : null };
    const where = D.drawCast(f, s, A.fMem, at, { drover: 330, idler: 230, moses: 268 }, { walk: () => ({ pace: 40, max: 4 }), wind: n >= 22 && n <= 26 ? 1 : 0.4 });
    if (where.moses) f.light(where.moses.x, 180, 40, 0.35 + A.flash * 0.4, 1);
    // fire running along the ground among the hail (9:23-25)
    if (fireK > 0.01) {
      const F = f.at(1).as('fire');
      for (let i = 0; i < 7; i++) {
        const sp = (14 + h2(i, 971) * 22) * (i % 2 ? 1 : -1), x = D.mod(h2(i, 972) * 720 + t * sp, 720) - 30, y = 180 + h2(i, 973) * 26 + (i % 3 === 0 ? 50 : 0); // clear of the people's row
        const sz = (y - FH) / 40;
        D.fire(F, t + i, Math.round(x), Math.round(y), Math.round(2 + sz * 3), 6 + sz * 10, fireK);
        f.light(x, y - 4, 26 + sz * 16, 0.55 * fireK, 1);
      }
    }
    // the near grain: standing, then beaten flat; the young wheat beside it untouched (9:31-32)
    const sway = Math.round(Math.sin(t * (n >= 22 && n <= 26 ? 2.4 : 0.9)) * (n >= 22 && n <= 26 ? 3 : 1));
    if (smitten < 0.99) f.layer(A.F.fore, 1.2, { x: -60 + sway, y: 270 - 58 + Math.round(smitten * 6), reveal: 1 - smitten, seed: 12 });
    if (smitten > 0.01) f.layer(A.F.foreFlat, 1.2, { x: -60, y: 270 - 58, reveal: smitten, seed: 13 });
    f.layer(A.F.wheat, 1.2, { x: 470 + Math.round(sway / 2), y: 270 - 58 + 4 });
    A.hail = hailK; A.fireK = fireK; A.cam = cam; A.goshen = s.track('goshenLit', n === 26 ? 1 : 0, 3);
  }

  D.scene({
    id: 'hail',
    textArea: 'top',
    verses: {
      '9:1': 'A clover pasture by a canal, seen from under a sycamore. The LORD says to Moses: go to Pharaoh, let my people go, that they may serve me.',
      '9:2': 'If you refuse, and hold them still: white egrets come in over the grazing herds.',
      '9:3': 'A shadow falls across the pasture: the hand of the LORD is on your cattle, horses, asses, camels, oxen and sheep. The beasts lift their heads.',
      '9:4': 'The view crosses the canal to Israel’s herds in the sun: the LORD will sever them from Egypt’s, and nothing of theirs shall die.',
      '9:5': 'Evening, rose over the pasture. The LORD sets a time: tomorrow.',
      '9:6': 'A grey morning. All the cattle of Egypt lie dead in the field, and the herdsman kneels among them.',
      '9:7': 'Pharaoh’s messenger stands at the canal: not one of Israel’s cattle is dead. Yet Pharaoh’s heart is hardened.',
      '9:8': 'Dusk at the brick kiln, its mouth full of fire. Take handfuls of the furnace’s ashes, and let Moses throw them toward heaven before Pharaoh.',
      '9:9': 'Moses kneels at the heap and fills his hands: it shall become fine dust over all Egypt, and boils on man and beast.',
      '9:10': 'He stands and flings the ashes up toward heaven, and they rise in a cloud.',
      '9:11': 'The ash spreads over the sky. The magicians cannot stand before Moses for the boils; they kneel and turn away.',
      '9:12': 'Pharaoh turns his back and walks away; the LORD has hardened his heart.',
      '9:13': 'Dawn in Pharaoh’s porch, the fields seen between the columns. Moses and Aaron come early and stand before him.',
      '9:14': 'Thus says the LORD: this time I will send all my plagues on your heart, that you may know there is none like me.',
      '9:15': 'Moses stretches out his hand: I could have struck you and your people with pestilence.',
      '9:16': 'Pharaoh lifts his chin. For this I raised you up: to show my power in you, and that my name be declared through all the earth.',
      '9:17': 'Moses points at him: do you still exalt yourself against my people?',
      '9:18': 'He points to the sky: tomorrow about this time, a very grievous hail. Far off, a dark bank of cloud lies on the fields.',
      '9:19': 'Send now and gather your cattle in from the field. One of Pharaoh’s servants turns and hurries out.',
      '9:20': 'Out in the barley under a heavy sky, the servant who feared the word drives his oxen into the byre.',
      '9:21': 'In the next field another man sits idle, his oxen still grazing in the open.',
      '9:22': 'The storm comes over. Moses stands on a dyke in the fields; the wind lays the barley over.',
      '9:23': 'Moses stretches his rod toward heaven: thunder, hail, and fire running along the ground.',
      '9:24': 'Hail, and fire mingled with the hail, very grievous, such as Egypt has never seen. The ground goes white.',
      '9:25': 'The hail strikes everything in the field: the oxen left out lie still, the palms are broken, the barley is beaten down.',
      '9:26': 'Far off to the east the storm’s edge ends: Goshen lies in the sun, and there is no hail there.',
      '9:27': 'In the porch, hail beyond the columns and lightning. Pharaoh bows his head: I have sinned; the LORD is righteous.',
      '9:28': 'He holds out his hand: entreat the LORD, it is enough. I will let you go.',
      '9:29': 'Moses lifts his hand: when I have gone out of the city I will spread my hands to the LORD, and the thunder will cease.',
      '9:30': 'But you and your servants, I know you will not yet fear the LORD. Moses and Aaron turn and go out.',
      '9:31': 'The barley lies smitten, for it was in the ear; the flax is broken, for it was in boll.',
      '9:32': 'But the wheat is green and low, not grown up, and it stands unharmed.',
      '9:33': 'Moses spreads his hands to the LORD; the thunder and hail cease, and the clouds draw off into the sun.',
      '9:34': 'Washed light in the porch. Pharaoh sees the storm is over, and he sins yet more.',
      '9:35': 'Evening. Pharaoh turns his back; his heart is hardened, and he will not let Israel go.',
    },

    setup(k) {
      const R = paintPorch(k), F = paintField(k);
      F.farm = k.layer(560, 270);
      D.paintHouse(F.farm, 418, 198, { w: 34, h: 22, side: 6, cols: [0xd8c4a0, 0xc0a888, 0xa08a6c, 0x6e5e4a], door: 12, doorH: 12, brick: true });
      for (let x = 458; x < 520; x++) for (let y = 188; y < 200; y++) if (!(x > 466 && x < 478 && y > 190)) F.farm.put(x, y, y < 190 ? 0xd0bc98 : (x + y) % 6 === 0 ? 0x8a7458 : 0xaa9474); // the byre wall and its gate
      return { P: paintPasture(k), pMem: {}, K: paintKiln(k), kMem: {}, R, rMem: {}, F, fMem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = n_(s.cur), where = placeOf(n);
      f.place(where);
      const sky = D.daylight(f, s, SKIES, skyOf(n), { pasture: PH, kiln: KH, porch: OH, field: FH }[where], 3);
      f.haze = 0.09; f.wash = 0.6;
      ({ pasture, kiln: kilnPlace, porch, field })[where](f, s, A, t, v, n);
      A.where = where;
      if (A.flash) f.ambient = sky.amb.map((c, i) => c + A.flash * [0.5, 0.52, 0.62][i]);
    },

    post(f, s, A) {
      const t = s.now, w = A.where;
      // the hand of the LORD on Egypt's cattle: a shadow that stops at the canal (9:3-5)
      if (w === 'pasture' && A.shade > 0.01) {
        for (let y = PH + 1; y < 250; y++) { const edge = canal(y) - A.cam - 6 + Math.sin(y / 7 + t) * 3; for (let x = 0; x < Math.min(480, edge); x++) f.blend(x, y, 0x2a3048, 0.32 * A.shade); }
      }
      if (w === 'kiln') {
        D.particles(t, 0.5, 6, (i, age, u) => f.puff(140 + Math.sin(i) * 6 + age * 3, 46 - age * 6, 6 + age * 3, 0.3 * (1 - u), 0x6a5a50));
        // the ashes thrown up toward heaven (9:10), spreading into a veil (9:11)
        if (A.ash > 0.01) D.particles(t, 0.07, 3.5, (i, age, u) => { const [hx, hy] = A.ashFrom; f.puff(hx + (h2(i, 1) - 0.5) * age * 40, hy - age * 46, 3 + age * 5, 0.55 * A.ash * (1 - u), i % 2 ? 0x6e665e : 0x9a9088); });
        if (A.ashVeil > 0.01) D.haze(f, t, 60, 170, 0x8a7c6e, 0.35 * A.ashVeil, 0.04);
      }
      if (w === 'field' && A.hail > 0.01) {
        const goshenX = f.sx(GOSHEN - 40, 0.4);
        for (let i = 0; i < 700 * A.hail; i++) {
          const x = (h2(i, 1) * 560 + t * 70) % 540 - 30, y = (h2(i, 2) * 300 + t * (220 + h2(i, 3) * 90)) % 290 - 10;
          if (x > goshenX - 20 - (y - 100) * 0.1) continue;
          const a = (y < 90 ? clamp((y - 40) / 50, 0, 1) * 0.6 : 0.8) * A.hail;
          for (let j = 0; j < 4; j++) f.blend(x - j * 0.3, y - j, 0xeef2f8, a * (1 - j * 0.2));
        }
        D.particles(t, 0.01, 0.25, (i, age, u) => { const x = h2(i, 5) * 480, y = FH + 4 + h2(i, 6) * 94; if (x < goshenX - 20) f.add(x, y - Math.sin(u * Math.PI) * 3, 0.5 * A.hail, 0.52 * A.hail, 0.56 * A.hail); });
      }
      if (w === 'field' && A.flash > 0.5) bolt((x, y) => f.add(x, y, 0.9, 0.9, 1), A.boltSeed, 60 + h2(A.boltSeed, 9) * 300, 92, FH);
      // Goshen, beyond the storm's edge, in the sun (9:26)
      if (w === 'field' && A.goshen > 0.01) { const gx = f.sx(GOSHEN - 40, 0.4); for (let y = 100; y < FH + 6; y++) for (let x = Math.max(0, Math.round(gx)); x < 480; x++) f.add(x, y, 0.16 * A.goshen, 0.12 * A.goshen, 0.04 * A.goshen); }
    },
  });
})(globalThis.Diorama);
