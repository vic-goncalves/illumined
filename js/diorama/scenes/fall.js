// Genesis 3. Close in under the tree of knowledge: one huge bough lies across the picture with the serpent
// wound along it and the fruit hanging at arm's length. Then the hiding place, seen from inside the thicket
// with leaves as big as faces, while a light walks between the trunks outside. Then the clearing where
// judgment is spoken, its grass going to thorn and dust as the day goes red and then dark. And last the
// wall of Eden from the outside: its gate full of fire, the bare country, and two people walking away.
// Its own: it starts as close as any scene in the book and ends as far off. Each place is wider, darker and
// emptier than the one before.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, noise1, bayer, clamp, lerp, smooth, TAU } = D;

  const SKIES = {
    gold: { cols: [0x9cb860, 0xc4d070, 0xe8e08c, 0xf8ecac, 0xfff6cc], amb: [1.08, 0.98, 0.78] },
    gleam: { cols: [0xb8b050, 0xe0c860, 0xfce084, 0xffeca8, 0xfff8d0], amb: [1.12, 0.94, 0.7] },
    chill: { cols: [0x4c6c74, 0x6c8c8c, 0x8ca8a0, 0xa8bcac, 0xc0ccb8], amb: [0.66, 0.74, 0.84] },
    cool: { cols: [0x7c5c5c, 0xb87c5c, 0xe8a464, 0xfcc880, 0xffe4a8], amb: [0.84, 0.7, 0.62] },
    judged: { cols: [0x2c1c38, 0x5c2c44, 0x9c4444, 0xd46c48, 0xf09c5c], amb: [0.82, 0.58, 0.54] },
    ash: { cols: [0x241c34, 0x44304c, 0x6c4858, 0x946460, 0xb08068], amb: [0.68, 0.56, 0.6] },
    tender: { cols: [0x2c2c54, 0x584870, 0x986880, 0xd89888, 0xf4c498], amb: [0.86, 0.72, 0.7] },
    twilight: { cols: [0x0c1230, 0x1a2048, 0x343060, 0x584470, 0x7c5c78], amb: [0.5, 0.5, 0.68] },
    waste: { cols: [0x06081a, 0x0c1028, 0x161a3c, 0x282448, 0x402c48], amb: [0.42, 0.42, 0.6] },
  };
  const num = (ref) => Number(ref.split(':')[1]);
  const skyName = (n) => (n <= 4 ? 'gold' : n <= 6 ? 'gleam' : n === 7 ? 'chill' : n <= 13 ? 'cool' : n <= 16 ? 'judged' : n <= 19 ? 'ash' : n <= 21 ? 'tender' : n === 22 ? 'twilight' : 'waste');
  const placeOf = (n) => (n <= 7 ? 'bough' : n <= 13 ? 'thicket' : n <= 22 ? 'clearing' : 'outside');

  // ---- under the bough
  const BOUGH = (x) => 118 - 26 * Math.sin((x + 40) / 190) + 6 * Math.sin(x / 37) + x * 0.02;
  const thick = (x) => 11 + clamp((x - 180) / 300, 0, 1) ** 1.5 * 26 + Math.sin(x / 23) * 1.6;
  const FRUIT = [[92, 126, 1], [148, 118, 2], [206, 124, 1], [248, 120, 3], [300, 132, 2], [62, 110, 2], [176, 98, 1], [274, 98, 1], [336, 118, 1]];
  const TAKEN = [226, 136]; // the one she takes

  // painted 40 pixels in from its layer's left edge, so the camera can drift
  function paintTrunk(whole) {
    const L = { put: (x, y, c) => whole.put(x + 40, y, c) };
    const B = [0xe0a878, 0xb07c5c, 0x80584a, 0x583c3e, 0x3a2a32];
    const bark = (u, along, x, y) => B[clamp(Math.floor((u + 1) * 1.7 + (vnoise(u * 5, along / 13, 211) - 0.5) * 2.6 + bayer(x, y) * 0.7), 0, 4)];
    for (let y = 0; y < 270; y++) { // the trunk, at the right edge of the picture
      const cx = 438 + Math.sin(y / 46) * 7, half = 40 + Math.exp(-(262 - y) / 34) * 40 + Math.max(0, 70 - y) * 0.16;
      for (let d = -half; d <= half; d++) L.put(cx + d, y, bark(d / half, y, Math.round(cx + d), y));
    }
    for (let x = -40; x < 430; x++) { const half = thick(x), cy = BOUGH(x); for (let d = -half; d <= half; d++) L.put(x, cy + d, bark(d / half * 0.95, x, x, Math.round(cy + d))); }
    for (const [x0, dx, dy, w] of [[120, -54, -70, 5], [214, 30, -90, 7], [300, -30, -80, 8], [70, -60, 34, 4]]) for (let i = 0; i < 70; i++) { const u = i / 70, half = w * (1 - u * 0.6), cx = x0 + dx * u, cy = BOUGH(x0) + dy * u + Math.sin(u * 5) * 3; for (let d = -half; d <= half; d++) L.put(cx + d, cy, bark(d / half, i, Math.round(cx + d), Math.round(cy))); }
  }
  // A fig-like leaf as long as a hand, pointing along angle a.
  function bigLeaf(L, x, y, len, a, cols, seed) {
    for (let i = 0; i < len; i++) {
      const u = i / len, half = len * 0.34 * Math.sin(Math.PI * Math.pow(u, 0.7)) * (0.82 + 0.18 * Math.cos(u * 17)), curl = u * u * len * 0.16;
      for (let d = -half; d <= half; d += 0.7) {
        const px = x + Math.cos(a) * i - Math.sin(a) * d, py = y + Math.sin(a) * i + Math.cos(a) * d + curl, vein = Math.abs(d) < 0.7 || Math.abs((i - Math.abs(d) * 0.9) % 7) < 0.8;
        L.put(px, py, vein ? cols[0] : d < 0 ? cols[1] : h2(i, seed) < 0.1 ? cols[3] : cols[2]);
      }
    }
  }

  function drawFruit(P, x, y, r, lit, t) {
    P.line(x, y - r * 4, x, y - r * 2, 0x3c2c30);
    P.ellipse(x, y, r * 2 + 2, r * 2 + 3, (px, py) => { const v = (px - x) + (py - y); return v < -r * 1.6 ? 0xf8a88c : v < r ? 0xd0443c : 0x84243c; });
    if (lit > 0.02) { P.glow(x - r, y - r, [1, 0.9, 0.6], lit); P.glow(x - r + 1, y - r, [1, 0.8, 0.5], lit * 0.8); P.glow(x - r, y - r + 1, [1, 0.7, 0.4], lit * 0.6); }
  }

  // The serpent wound on the bough: over it, under it, its head coming down beside her.
  const SCALE = [0xf4dc78, 0xc8a03c, 0x8c6c2c, 0x50401f, 0x2c261c];
  function drawSerpent(P, t, lean) {
    const pts = [];
    for (let i = 0; i <= 300; i++) {
      const x = 410 - i * 0.62, coil = Math.sin(i / 15.5 + Math.sin(t * 0.5) * 0.15), back = Math.cos(i / 15.5) < -0.1 && i < 240;
      pts.push([x, BOUGH(x) + coil * (thick(x) + 4), 7 - Math.abs(i - 150) / 150 * 1.8, back, i]);
    }
    const [x0, y0] = pts[pts.length - 1];
    for (let i = 1; i <= 64; i++) { const u = i / 64; pts.push([x0 - u * (10 + lean * 14) - Math.sin(u * 3.4) * 12, y0 + u * (30 + lean * 24) + Math.sin(t * 1.1 + u * 3) * 2 * u, 5.2 - u, false, 300 + i]); }
    for (const [x, y, r, back, i] of pts) {
      if (back) continue;
      for (let dy = -r; dy <= r; dy++) for (let dx = -1; dx <= 1; dx++) { const v = dy / r, band = i % 26 < 9; P.put(x + dx, y + dy, SCALE[clamp(Math.floor((v + 1) * 1.5 + (band ? 1.4 : 0) + ((i + Math.round(dy)) % 3 === 0 ? 0.5 : 0)), 0, 4)]); }
    }
    const [hx, hy] = pts[pts.length - 1];
    P.ellipse(hx - 3, hy + 2, 8, 5, (x, y) => SCALE[y < hy ? 0 : y < hy + 4 ? 1 : 2]);
    P.ellipse(hx - 9, hy + 3, 4, 3, (x, y) => SCALE[y < hy + 3 ? 1 : 2]);
    P.rect(hx - 6, hy, 2, 2, 0x1c1418); P.put(hx - 6, hy, 0xfcf4d0);
    if (Math.sin(t * 3.1) > 0.4) { P.line(hx - 13, hy + 4, hx - 19, hy + 5, 0xd03c34); P.put(hx - 20, hy + 4, 0xd03c34); P.put(hx - 20, hy + 6, 0xd03c34); }
  }
  // and on its belly, in the dust
  function drawCrawling(P, x, y, dir, t) {
    for (let i = 70; i >= 0; i--) { const px = x - dir * i, py = y + Math.sin(i / 7 - t * 5) * 3.2 * Math.min(1, i / 12), r = 4.2 * Math.min(1, (72 - i) / 30); for (let d = -r; d <= r; d++) P.put(px, py + d, i % 14 < 5 ? 0x4c3424 : d < 0 ? 0xffdc8c : 0xc49450); }
    P.ellipse(x + dir * 4, y, 7, 4, 0xffdc8c); P.rect(x + dir * 7, y - 2, 2, 2, 0x1c1418);
  }

  // ---- outside: the wall of the garden, seen from the waste
  const GATE = 168, WALL = (x) => 70 + noise1(x / 60, 231) * 24 + noise1(x / 17, 232) * 9 - Math.max(0, 70 - Math.abs(x - GATE)) * 0.3 + Math.max(0, x - 300) * 0.16;

  D.scene({
    id: 'fall',
    textArea: 'top',
    verses: {
      '3:1': 'Close under the tree in the midst of the garden. A serpent lies wound along its great bough, and its head comes down beside the woman.',
      '3:2': 'She answers it, her hand held out to all the trees around them.',
      '3:3': 'She draws back from the red fruit hanging over her.',
      '3:4': 'The serpent slides lower, close by her face.',
      '3:5': 'The fruit shines as if lit from inside. She comes back to it, and the man comes up behind her.',
      '3:6': 'She reaches up, takes it and eats; then she turns and gives it to him, and he eats.',
      '3:7': 'The gold goes out of the light. They look down at themselves, and cover themselves with fig leaves.',
      '3:8': 'The cool of the day, from inside a thicket. They crouch behind its leaves while a light walks between the trees outside.',
      '3:9': 'The light stops in front of the leaves. The man lifts his head.',
      '3:10': 'He stands up out of hiding, with his head bowed.',
      '3:11': 'The light comes nearer. He does not look at it.',
      '3:12': 'He points to the woman.',
      '3:13': 'She stands, and points back toward the tree and the serpent.',
      '3:14': 'A red clearing at sunset. The serpent drops to the ground and goes on its belly through the dust.',
      '3:15': 'It passes by the woman’s heel; she draws back her foot, and it turns away.',
      '3:16': 'The woman sinks to her knees, her head down.',
      '3:17': 'The green goes out of the ground around the man, and leaves it dust.',
      '3:18': 'Thorns and thistles push up through the dust on every side.',
      '3:19': 'He kneels. Earth runs out between his fingers, back to the earth.',
      '3:20': 'A softer light. He reaches out his hand to her, and gives her a name: Eve.',
      '3:21': 'Warmth comes round them both, and they are clothed in coats of skins.',
      '3:22': 'Dusk. Far back among the dark trunks the tree of life is still shining. They both look at it.',
      '3:23': 'Night, from outside: a wall of rock and dark trees, one gate with the garden’s light behind it, and two people coming out onto bare ground.',
      '3:24': 'Cherubim stand in the gate, and between them a sword of flame turns every way. Far out on the waste, the two look back.',
    },

    setup(k) {
      // under the bough: pale wood behind, the bough itself, leaves over the top and close to the reader
      const back = k.layer(560, 240); D.paintGrove(back, { trunks: 12, girth: 18, base: (x) => 214 + Math.sin(x / 30) * 3, bark: [0xe0dc94, 0xc0c480, 0x9cac6c, 0x80985c], leaf: [0xe4e48c, 0xc8d474, 0xa8c05c, 0x88a850], canopy: 120, seed: 201 });
      const turf = k.layer(560, 76); D.paintLand(turf, { top: 200, line: (x) => 208 + Math.sin(x / 50) * 4, seed: 202, cols: [0xd8dc84, 0xacbc5c, 0x7c9c48, 0x54803f, 0x386438], marks: [['grass', 18, [0xe0e488, 0x8cac50, 0x34603c]]] });
      const tree = k.layer(580, 270); paintTrunk(tree);
      const G = [0xd4e48c, 0x90b45c, 0x5c8c48, 0x3c683c], DK = [0x7ca460, 0x406c44, 0x2c5440, 0x1e3c34];
      const leaves = k.layer(560, 190);
      for (let i = 0; i < 130; i++) { const x = h2(i, 203) * 540, y = h2(i, 204) ** 1.4 * 96 - 12 + (x > 330 ? 12 : 0); bigLeaf(leaves, x, y, 15 + h2(i, 205) * 16, 0.5 + (h2(i, 206) - 0.5) * 2.6, y < 34 ? DK : G, i); }
      const close = k.layer(620, 190);
      for (let i = 0; i < 16; i++) { const left = i % 2, x = left ? h2(i, 207) * 60 - 6 : 560 + h2(i, 207) * 60; bigLeaf(close, x, 120 + h2(i, 208) * 70, 44 + h2(i, 209) * 26, (left ? -0.7 : Math.PI + 0.7) + (h2(i, 210) - 0.5) * 0.9, [0x5c8458, 0x2c5440, 0x1c3c34, 0x142c2c], i); }

      // the thicket: the evening wood outside, then two screens of great leaves with a gap between them
      const dusk = k.layer(620, 230); D.paintGrove(dusk, { trunks: 10, girth: 26, base: (x) => 190 + Math.sin(x / 24) * 4, bark: [0xd09060, 0x98644c, 0x684440, 0x443036], leaf: [0xc49c4c, 0x8c8040, 0x5c6840, 0x3c5038], canopy: 80, seed: 212 });
      const path = k.layer(620, 90); D.paintLand(path, { top: 178, line: (x) => 184 + Math.sin(x / 40) * 4, seed: 213, cols: [0xe8bc70, 0xb8904c, 0x80783f, 0x546038, 0x384c34], marks: [['grass', 14, [0xf0cc80, 0x8c8444, 0x3c4c34]]] });
      const screen = k.layer(600, 270), screen2 = k.layer(640, 270);
      const S1 = [0x7c9454, 0x44643c, 0x2e4c38, 0x1e3830], S2 = [0x34503c, 0x1c3430, 0x142828, 0x0e1c20];
      for (let i = 0; i < 150; i++) { const a = h2(i, 214) * TAU, x = 300 + Math.cos(a) * (228 + h2(i, 215) * 70), y = 140 + Math.sin(a) * (116 + h2(i, 216) * 50); bigLeaf(screen, x, y, 26 + h2(i, 217) * 26, Math.atan2(146 - y, 300 - x) + (h2(i, 218) - 0.5) * 2, S1, i); }
      for (let i = 0; i < 46; i++) { const a = (i / 46) * TAU, x = 320 + Math.cos(a) * (296 + h2(i, 219) * 30), y = 136 + Math.sin(a) * (150 + h2(i, 220) * 24); bigLeaf(screen2, x, y, 64 + h2(i, 221) * 40, Math.atan2(140 - y, 320 - x) + (h2(i, 222) - 0.5) * 1.5, S2, i); }
      const cover = k.layer(540, 90); cover.rect(0, 74, 540, 16, (x, y) => (vnoise(x / 9, y / 4, 222) > 0.5 ? 0x1c3430 : 0x142828)); // what they crouch behind
      for (let i = 0; i < 64; i++) bigLeaf(cover, h2(i, 223) * 540, 88 - h2(i, 224) * 14, 28 + h2(i, 225) * 24, -Math.PI / 2 + (h2(i, 226) - 0.5) * 1.7, i % 3 ? S1 : [0x9cac5c, 0x5c7844, 0x3c5c3c, 0x2c4834], i);

      // the clearing: a ring of black trunks round open ground, green and then cursed
      const ring = k.layer(620, 220); D.paintGrove(ring, { trunks: 19, girth: 15, base: (x) => 152 + Math.abs(x - 310) * 0.06, bark: [0x8c4c4c, 0x5c3440, 0x3c2434, 0x281c2c], leaf: [0x7c4c44, 0x4c3c3c, 0x342e38, 0x221f2e], canopy: 66, gap: [262, 358], seed: 227 });
      const line = (x) => 150 + Math.sin(x / 44) * 3 + Math.abs(x - 310) * 0.05;
      const green = k.layer(620, 130), cursed = k.layer(620, 130);
      D.paintLand(green, { top: 140, line, seed: 228, cols: [0xc0a058, 0x948848, 0x6c7840, 0x4c6038, 0x344830], marks: [['grass', 18, [0xd4b464, 0x7c8044, 0x2c4030]]] });
      D.paintLand(cursed, { top: 140, line, seed: 229, cols: [0xc08468, 0xa06854, 0x80504a, 0x603c40, 0x442c34], marks: [['stone', 2, [0xd8a084, 0x986858, 0x4c3038]], ['crack', 4, [0, 0, 0x38242c]], ['clod', 7, [0xc48c70, 0, 0x4c3038]]] });
      const thorns = Array.from({ length: 26 }, (_, i) => { const y = 168 + h2(i, 241) * 98, size = 0.5 + (y - 168) / 98 * 1.1; return { x: h2(i, 242) * 480, y, size, at: h2(i, 243) * 0.5, thistle: i % 3 === 0, L: D.paintPlant(k, 'thorn', 244 + i, size, [0x6c4448, 0x4c303c, 0x382430, 0x281c28]) }; }).filter((th) => Math.abs(th.x - 240) > 74 || th.y < 190).sort((a, b) => a.y - b.y);
      const far = D.paintPlant(k, 'oak', 141, 0.62, [0xfff0b0, 0xe8cc70, 0xb8a450, 0x84884c, 0x5c7048]);

      // outside
      const wall = k.layer(760, 210);
      D.paintRange(wall, { ridge: WALL, cols: [0x8c7c94, 0x645878, 0x46405e, 0x302c46], strata: 15, grain: 15, seed: 233, light: -1 });
      for (let y = 0; y < 190; y++) for (let x = GATE - 34; x <= GATE + 34; x++) { // the gate, cut right through
        const p = y * 760 + x, half = 28 + (vnoise(y / 9, x < GATE ? 1 : 2, 234) - 0.5) * 7;
        if (Math.abs(x - GATE) < half && y > 78 + (1 - Math.sqrt(1 - ((x - GATE) / 38) ** 2)) * 26) wall.mask[p] = 0;
      }
      const crown = k.layer(760, 130);
      for (let i = 0; i < 150; i++) { const x = (i / 150) * 760, top = WALL(x) + 8, r = 9 + h2(i, 235) * 12; crown.ellipse(x, top - h2(i, 236) * 26, r, r * 0.8, (px, py) => { const v = (py - top + 14) / 14 - (px - x) / r * 0.4 + (vnoise(px / 2, py / 2, 237) - 0.5); return v < -0.7 ? 0x4c6460 : v < 0.2 ? 0x2c4448 : 0x1c2c38; }); }
      const waste = k.layer(760, 130);
      D.paintLand(waste, { top: 160, line: (x) => 182 + Math.sin(x / 60) * 4 + Math.max(0, x - 260) * 0.03, seed: 238, cols: [0x8c7484, 0x6c5870, 0x50445c, 0x3a3248, 0x2a2638], marks: [['stone', 4.5, [0xa48c98, 0x645468, 0x2c2638]], ['crack', 3, [0, 0, 0x241f30]]] });
      return { back, turf, tree, leaves, close, dusk, path, screen, screen2, cover, ring, green, cursed, thorns, far, wall, crown, waste, stars: D.makeStars(360, 520, 170), mem: {} };
    },

    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where); A.n = n; A.v = v; A.where = where;
      const { night } = D.daylight(f, s, SKIES, skyName(n), { bough: 214, thicket: 190, clearing: 152, outside: 184 }[where], 2.6);
      A.night = night; f.haze = 0.1; f.wash = 0.8; f.camera(0); D.overcast(f);
      ({ bough, thicket, clearing, outside })[where](f, s, A, t, v, n);
    },

    post(f, s, A) {
      const t = s.now, n = A.n, v = A.v;
      if (A.where === 'bough') {
        const k = s.track('sunny', n === 7 ? 0 : 1, 2);
        if (k > 0.02) { D.shaft(f, t, 110, 246, k * 0.8, { spread: 34, lean: 90, color: 0xfffac0 }); D.shaft(f, t, 300, 240, k * 0.6, { spread: 24, lean: 90, color: 0xfffac0 }); for (let i = 0; i < 40; i++) { const x = (h2(i, 1) * 520 + t * 3) % 520 - 20, y = 100 + h2(i, 3) * 150 + Math.sin(t * 0.6 + i) * 7; if (Math.sin(t * 1.3 + i * 1.9) > 0.1) f.add(x, y, 0.4 * k, 0.34 * k, 0.14 * k); } }
        if (k < 0.98) D.haze(f, t, 120, 270, 0x8ca0a8, (1 - k) * 0.6, 0.02);
      } else if (A.where === 'thicket') {
        // leaves carried on the wind of the day, and the light beyond the thicket
        for (let i = 0; i < 26; i++) { const x = ((h2(i, 1) * 560 + t * (34 + h2(i, 2) * 34)) % 560) - 40, y = 90 + h2(i, 3) * 130 + Math.sin(t * 2 + i) * 10; f.blend(x, y, i % 3 ? 0xe8b058 : 0x94a050, 0.9); f.blend(x + 1, y, 0x8c6c3c, 0.8); }
        presence(f, t, A.lx, 150, 1.5, 64);
      } else if (A.where === 'clearing') {
        if (A.voice > 0.02) { presence(f, t, 284, 138, A.voice, 34); D.shaft(f, t, 284, 176, A.voice * 0.6, { spread: 26, lean: 8 }); }
        if (n === 14 || n === 15) for (let i = 0; i < 24; i++) { const u = (t * 0.8 + h2(i, 1)) % 1; f.puff(A.sx + (h2(i, 2) - 0.5) * 60, 244 - u * 9, 1 + u * 3, (1 - u) * 0.35, 0xd8a084); }
        if (n === 19 && v > 1.6) D.particles(t, 0.012, 0.9, (i, age) => { const y = 226 + age * age * 34; if (y < 244) { f.blend(176 + (h2(i, 1) - 0.5) * 9 + Math.sin(age * 7 + i), y, i % 2 ? 0xe0a888 : 0xa87060, 0.9); } });
        if (n === 21) D.particles(t, 0.035, 2.4, (i, age, u) => { const a = h2(i, 5) * TAU, r = 14 + u * 60; f.add(212 + Math.cos(a) * r, 204 + Math.sin(a) * r * 0.6, 0.7 * (1 - u), 0.52 * (1 - u), 0.24 * (1 - u)); });
        if (A.dust > 0.02) D.haze(f, t, 160, 262, 0xc08c78, A.dust * 0.4, 0.04);
      } else {
        D.haze(f, t, 180, 262, 0x5c5070, 0.5, 0.05);
        // what comes through the gate: light on the ground, then sparks off the sword
        for (let y = 186; y < 262; y++) { const u = (y - 186) / 76, half = 22 + u * 70; for (let x = Math.round(GATE - 40 + u * 34 - half); x < GATE - 40 + u * 34 + half; x++) { const e = 1 - Math.abs(x - GATE + 40 - u * 34) / half; if (e * (1 - u * 0.75) * (0.55 + A.guard * 0.35) > bayer(x, y)) f.blend(x, y, A.guard > 0.5 ? 0xffa860 : 0xe8dc94, 0.24); } }
        if (A.guard > 0.02) D.particles(t, 0.018, 1.8, (i, age, u) => { const a = h2(i, 7) * TAU; f.add(GATE - 40 + Math.cos(a) * (6 + age * 26), 140 + Math.sin(a) * 12 - age * 28, A.guard * (1 - u), A.guard * 0.5 * (1 - u), A.guard * 0.14 * (1 - u)); });
      }
    },
  });

  // The LORD's presence: light and drifting motes, never a figure.
  function presence(f, t, x, y, k, r) {
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) { const d = Math.hypot(dx * 1.3, dy) / r; if (d < 1 && (1 - d) ** 1.6 * k * 0.95 > bayer(Math.round(x + dx), Math.round(y + dy))) f.blend(x + dx, y + dy, 0xfff6cc, 0.45); }
    for (let i = 0; i < 34; i++) { const a = t * 0.5 + i * 0.7, q = 8 + (i % 6) * r * 0.2; if (Math.sin(t * 2 + i) > 0) f.add(x + Math.cos(a) * q, y + Math.sin(a * 1.3) * q * 0.9, 0.8 * k, 0.7 * k, 0.4 * k); }
  }

  function bough(f, s, A, t, v, n) {
    const P = f.at(1);
    f.camera(s.track('boughCam', n === 2 ? -14 : n === 4 || n >= 6 ? 10 : 0, 5));
    f.layer(A.back, 0.4, { x: -40, y: -6 });
    f.layer(A.turf, 1, { x: -40, y: 200 });
    f.layer(A.tree, 1, { x: -40 });
    f.layer(A.leaves, 1, { x: -30 + Math.round(Math.sin(t * 0.6)), y: -4 });
    const lit = s.track('shine', n === 5 || n === 6 ? 1 : n === 3 ? 0.35 : 0, 1.6);
    for (const [x, y, r] of FRUIT) drawFruit(P, x, y + Math.sin(t * 0.8 + x) * 0.7, r, lit, t);
    const took = n > 6 || (n === 6 && v > 1.7);
    if (!took) { drawFruit(P.as('fruit'), TAKEN[0], TAKEN[1], 3, lit, t); if (lit > 0.02) f.light(TAKEN[0], TAKEN[1], 70, lit * (0.8 + 0.15 * Math.sin(t * 2)), 1); }
    drawSerpent(P.as('serpent'), t, s.track('lean', n === 4 || n === 5 ? 1 : n === 7 ? -0.6 : 0, 1.8));
    const wear = n === 7 ? 'fig' : null, wearReveal = n === 7 ? D.window(v, 1.2, 2) : 1;
    const e = { person: 'eve', x: 176, dir: 1, look: 'up', wear, wearReveal, scale: 3 }, a = { person: 'adam', x: 74, dir: 1, wear, wearReveal, scale: 3 };
    if (n === 2) Object.assign(e, { x: 170, hand: [8, -17], look: 'ahead' });
    if (n === 3) Object.assign(e, { x: 148, dir: 1, backward: true });
    if (n === 4) Object.assign(e, { x: 150, look: 'ahead' });
    if (n === 5) { Object.assign(e, { x: 192 }); a.x = 104; a.look = 'up'; }
    if (n === 6) {
      a.x = 124; e.x = 192;
      if (v < 1.7) Object.assign(e, { pose: 'reach', hand: [9, -28] });
      else if (v < 3.6) Object.assign(e, { hold: true, hand: [4, -20], look: 'ahead' });
      else { Object.assign(e, { dir: -1, look: 'ahead', hold: v < 5, hand: [8, -17] }); Object.assign(a, { hold: v >= 5, hand: v > 6.4 ? [4, -20] : [8, -17], look: 'ahead' }); }
    }
    if (n === 7) { Object.assign(e, { x: 182, dir: -1, look: 'down', hand: [2, -11] }); Object.assign(a, { x: 106, dir: 1, look: 'down', hand: [2, -11] }); }
    D.drawCast(f, s, A.mem, { man1: a, woman1: e }, { man1: 74, woman1: 176 }, { feet: () => 258, fade: 0.5, walk: () => ({ pace: 30, max: 2.2 }) });
    f.layer(A.close, 1.2, { x: -44 + Math.round(Math.sin(t * 0.8)), y: 90 });
  }

  function thicket(f, s, A, t, v, n) {
    const walk = s.track('lightX', n === 8 ? (v < 0.4 ? 60 : 372) : n <= 10 ? 330 : 318, n === 8 ? 8 : 3);
    A.lx = walk;
    f.layer(A.dusk, 0, { x: -70, y: 0 });
    f.layer(A.path, 0, { x: -70, y: 178 });
    f.light(walk, 168, 150, 1.1, 0);
    f.layer(A.screen, 0, { x: -60 + Math.round(Math.sin(t * 0.9)), y: 0 });
    const a = { person: 'adam', x: 172, dir: 1, wear: 'fig', scale: 3, pose: 'kneel', look: 'down' }, e = { person: 'eve', x: 244, dir: -1, wear: 'fig', scale: 3, pose: 'kneel', look: 'down' };
    if (n === 9) Object.assign(a, { look: 'up' });
    if (n >= 10) Object.assign(a, { pose: 'stand' });
    if (n === 11) Object.assign(a, { dir: -1 });
    if (n === 12) Object.assign(a, { dir: 1, hand: [8, -15], look: 'ahead' }), Object.assign(e, { dir: -1, look: 'up' });
    if (n === 13) Object.assign(e, { pose: 'stand', dir: 1, hand: [8, -18], look: 'ahead' });
    f.light(208, 216, 90, 0.5, 0);
    D.drawCast(f, s, A.mem, { man2: a, woman2: e }, { man2: 172, woman2: 244 }, { feet: () => 262, fade: 0.5 });
    f.layer(A.cover, 0, { x: -30 + Math.round(Math.sin(t * 0.7 + 1)), y: Math.round(s.track('coverY', n >= 10 ? 214 : 190, 2)) });
    f.layer(A.screen2, 0, { x: -80 - Math.round(Math.sin(t * 0.7)), y: 0 });
  }

  function clearing(f, s, A, t, v, n) {
    const P = f.at(0), curse = s.p('3:17', 4), shine = s.track('lifeShines', n === 22 ? 1 : 0.35, 2.5);
    f.sunAt = [240, 150, 0.6];
    // through the gap in the ring, the tree of life
    f.layer(A.far, 0, { x: 244 - A.far.w / 2, y: 158 - A.far.h, reveal: 1 });
    for (let i = 0; i < 26; i++) { const a = h2(i, 1) * TAU, r = Math.sqrt(h2(i, 2)); P.glow(244 + Math.cos(a) * r * 27, 113 + Math.sin(a) * r * 12, [1, 0.86, 0.42], 0.95 + shine * 0.3 * Math.sin(t * 1.5 + i)); }
    f.light(244, 116, 60 + shine * 80, shine * 0.9, 0);
    f.layer(A.ring, 0, { x: -66, y: 0 });
    f.layer(A.green, 0, { x: -66, y: 140 });
    if (curse > 0) f.layer(A.cursed, 0, { x: -66, y: 140, reveal: curse, seed: 8 });
    A.dust = curse * (n <= 19 ? 1 : 0.4);
    const thorn = s.p('3:18', 3.4), order = [];
    for (const th of A.thorns) { const g = smooth(clamp(thorn * 1.5 - th.at, 0, 1)); if (g > 0) order.push([th.y, () => { D.place(f, th.L, th.x, th.y, { grow: g }); if (th.thistle && g > 0.9) for (let i = -1; i <= 1; i++) { const x = th.x + i * 7 * th.size, y = th.y - (21 - Math.abs(i) * 5) * th.size; P.ellipse(x, y, 1.6 * th.size + 0.6, 1.4 * th.size, 0xb470b0); P.rect(x - 1, y + 1, 2, 2, 0x5c7850); } }]); }
    A.voice = s.track('voice', n <= 19 || n === 21 ? 1 : 0, 2);
    f.light(202, 206, 110, 0.4, 0);
    if (A.voice > 0.02) f.light(284, 146, 150, A.voice * 0.8, 0);
    const wear = n >= 21 ? 'skins' : 'fig';
    const a = { person: 'adam', x: 152, dir: 1, look: 'down', wear, scale: 2 }, e = { person: 'eve', x: 244, dir: 1, look: 'down', wear, scale: 2 };
    if (n === 15) { if (v > 1.6) Object.assign(e, { x: 222, backward: true }); }
    if (n >= 16) Object.assign(e, { x: 226, pose: 'kneel', dir: -1 });
    if (n === 19) Object.assign(a, { pose: 'kneel', hand: [6, -9] });
    if (n === 20) { Object.assign(a, { x: 178, hand: [8, -15], look: 'ahead' }); Object.assign(e, { pose: v > 2 ? 'stand' : 'kneel', look: 'up', smile: v > 2 }); }
    if (n === 21) { Object.assign(a, { x: 190, look: 'ahead', wearReveal: D.window(v, 0.8, 2.4) }); Object.assign(e, { x: 234, pose: 'stand', look: 'ahead', wearReveal: D.window(v, 0.8, 2.4) }); f.light(212, 208, 120, 0.8, 0); }
    if (n === 22) { Object.assign(a, { x: 186, dir: 1, look: 'up' }); Object.assign(e, { x: 220, pose: 'stand', dir: 1, look: 'up' }); }
    order.push([240, () => D.drawCast(f, s, A.mem, { man3: a, woman3: e }, { man3: 152, woman3: 244 }, { feet: () => 240, fade: 0.5 })]);
    A.sx = 0;
    if (n === 14 || n === 15) {
      const fell = n === 15 ? 1 : D.window(v, 0.2, 0.9), x = n === 14 ? 400 - Math.max(0, v - 1.2) * 22 : v < 2.6 ? 330 - v * 24 : 268 + (v - 2.6) * 34;
      A.sx = x;
      if (x < 560) order.push([252, () => drawCrawling(P.as('serpent'), x, lerp(120, 252, fell * fell), n === 15 && v >= 2.6 ? 1 : -1, t)]);
    }
    for (const [, draw] of order.sort((p, q) => p[0] - q[0])) draw();
  }

  // A cherub of the gate: a burning body between great wings, as tall as the gateway.
  function drawCherub(P, x, base, side, t, k) {
    for (let y = 0; y < 60; y++) { const half = 3 + Math.sin(Math.min(1, y / 46) * 2.6) * 5; for (let d = -half; d <= half; d++) { const e = Math.abs(d) / half; P.glow(x + d, base - y, [1, 0.94 - e * 0.3, 0.72 - e * 0.45], k * (0.95 - e * 0.35)); } }
    for (let dy = -5; dy <= 5; dy++) for (let dx = -4; dx <= 4; dx++) if ((dx / 4.4) ** 2 + (dy / 5.4) ** 2 <= 1) P.glow(x + dx, base - 65 + dy, [1, 0.97, 0.84], k);
    const beat = Math.sin(t * 1.3 + side) * 4;
    for (const [len, rise, s2] of [[40, 34, -1], [40, 34, 1], [26, 60, -1], [26, 60, 1]]) for (let i = 0; i < len; i++) {
      const u = i / len, wx = x + s2 * (4 + i * 0.75), wy = base - 48 - Math.sin(u * 2.2) * (rise * 0.6 + beat) + u * u * 12, feather = (1 - u) * 13 + 5 + (i % 4);
      for (let j = 0; j < feather; j++) P.glow(wx, wy + j, j < 2 ? [1, 0.98, 0.86] : i % 4 === 0 ? [0.8, 0.5, 0.24] : [0.98, 0.78 - j * 0.016, 0.44 - j * 0.012], k * (0.95 - j / feather * 0.5));
    }
  }

  function outside(f, s, A, t, v, n) {
    const P = f.at(0), X = GATE - 40;
    D.drawStars(f, t, A.stars, 1);
    const guard = s.p('3:24', 2.6); A.guard = guard;
    // the garden seen through its gate
    for (let y = 70; y < 200; y++) for (let x = X - 32; x <= X + 32; x++) P.glow(x, y, [1, 0.9 - (y - 70) / 420, 0.52], (0.5 + (y - 70) / 300) * (1 - guard * 0.45));
    P.rect(X - 32, 176, 66, 24, (x, y) => (y < 178 ? 0xf4ec9c : 0x94a050));
    for (const [dx, base, size] of [[12, 178, 0.8], [-9, 186, 1.2]]) {
      P.line(X + dx, base, X + dx + 1, base - 34 * size, 0x5c4c3c, 3);
      for (const [ox, oy, r] of [[-7, -38, 8], [7, -40, 8], [0, -48, 9]]) P.ellipse(X + dx + ox * size, base + oy * size, r * size * 1.2, r * size, (x, y) => ((x * 3 + y * 5) % 7 === 0 ? 0xf8d868 : y < base + (oy - 2) * size ? 0xb8c464 : 0x6c8c48));
    }
    f.layer(A.crown, 0, { x: -40, y: 0 });
    f.layer(A.wall, 0, { x: -40, y: 0 });
    f.layer(A.waste, 0, { x: -40, y: 160 });
    f.light(X, 150, 120 + guard * 60, 0.8 + guard * 0.5, 0);
    if (guard > 0) {
      const G = f.at(0, { reveal: guard });
      drawCherub(G.as('cherub'), X - 44, 196, 0, t, 1); drawCherub(G.as('cherub'), X + 44, 196, 2, t, 1);
      const S = G.as('flaming sword'), ang = t * 1.9, cx = X, cy = 138;
      for (let trail = 5; trail >= 0; trail--) { const a = ang - trail * 0.13; for (let i = -12; i <= 46; i++) { const w = i < 0 ? 1.4 : 3.2 * (1 - i / 50) + noise1(t * 9 + i * 0.4, trail) * 2.4, x = cx + Math.cos(a) * i * 0.62, y = cy + Math.sin(a) * i; for (let d = -w; d <= w; d++) S.glow(x - Math.sin(a) * d * 0.8, y + Math.cos(a) * d * 0.8, trail === 0 ? (Math.abs(d) < w * 0.45 ? [1, 0.98, 0.8] : [1, 0.74, 0.26]) : trail < 3 ? [1, 0.52, 0.16] : [0.72, 0.22, 0.1], 1 - trail * 0.13); } }
      f.light(cx, cy + 10, 190, guard * (1 + 0.15 * Math.sin(t * 9)), 0);
    }
    // the two, going out across the bare ground
    const skins = { wear: 'skins' }, gone = n === 24;
    const at = (x) => 200 + clamp((x - X) / 250, 0, 1) * 46;
    const out = D.drawCast(f, s, A.mem, { man4: { ...skins, person: 'adam', x: gone ? 392 : X + 130, dir: gone ? -1 : 1, look: gone ? 'ahead' : 'down' }, woman4: { ...skins, person: 'eve', x: gone ? 372 : X + 108, dir: gone ? -1 : 1, look: gone ? 'ahead' : 'down' } }, { man4: X + 40, woman4: X + 18 }, { feet: at, fade: 0.5, walk: () => ({ pace: 26, max: 8 }) });
    if (out.man4) f.light(out.man4.x - 10, out.man4.y - 14, 46, 0.8, 0);
  }
})(globalThis.Diorama);
