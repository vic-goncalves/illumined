// Materials: the plumbing every scene needs, so a scene's own code goes into what makes it unique.
// Each takes settings and seeds instead of being a finished place: two fields of grass with
// different seeds, horizons and light are two different fields.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, rgb } = D;

  // Sky and light for a time of day. skies: { name: { cols: [5 colours, top down], amb: [r, g, b] } },
  // each scene its own. Fades between them over `dur` seconds. Returns { cols, amb, night (0..1) }.
  D.daylight = function (f, s, skies, name, horizon, dur) {
    const sky = s.track('sky', [...skies[name].cols.flatMap((c) => rgb(c)), ...skies[name].amb], dur || 3);
    const amb = sky.slice(15, 18), cols = [0, 1, 2, 3, 4].map((i) => sky.slice(i * 3, i * 3 + 3));
    f.sky(cols, horizon);
    f.ambient = amb;
    return { cols, amb, night: clamp(1 - (amb[0] + amb[1] + amb[2]) / 2.2, 0, 1) };
  };

  // A field of stars across `w` world pixels, thicker near the top of the sky.
  D.makeStars = function (n, w, h) {
    const stars = [];
    for (let i = 0; i < n; i++) stars.push({ x: Math.floor(h2(i, 1) * w), y: Math.floor(Math.pow(h2(i, 2), 1.5) * h), b: 0.15 + Math.pow(h2(i, 3), 2) * 0.85 });
    return stars;
  };
  D.drawStars = function (f, t, stars, vis) {
    for (const st of stars) {
      const tw = st.b * vis * (0.6 + 0.4 * D.noise1(t * (0.5 + st.b * 2), st.x * 7 + st.y));
      if (tw > 0.03) f.blendSky(f.sx(st.x, 0.04), st.y, [1, 0.96, 0.86], clamp(tw, 0, 1));
    }
  };

  // A plain sun disc in the sky.
  D.drawSun = function (f, x, y) {
    const sk = f.at(0.04, { sky: true });
    for (let dy = -9; dy <= 9; dy++) for (let dx = -9; dx <= 9; dx++) if (Math.hypot(dx, dy) <= 8.5) sk.put(x + dx, y + dy, Math.hypot(dx, dy) < 6.5 ? PAL.honey[0] : PAL.honey[1]);
  };

  // Ground seen from the side, filling layer L whose top row sits at world row `top`, with the
  // horizon at world row `horizon`. kind: 'grass', 'dry' (cracked earth) or 'damp'.
  // opts.seed changes the pattern; opts.color(x, worldY, d, n) may return a colour to use instead.
  D.paintTerrain = function (L, kind, top, horizon, opts) {
    opts = opts || {};
    const [t0, t1, t2, t3] = PAL.terra, G = PAL.green, seed = opts.seed || 0;
    for (let x = 0; x < L.w; x++)
      for (let y = 0; y < L.h; y++) {
        const wy = y + top, d = wy - horizon;
        if (d < 0) continue;
        const n = vnoise(x * 0.14, wy * 0.3, (kind === 'grass' ? 9 : 3) + seed) * 0.6 + vnoise(x * 0.04, wy * 0.08, 4 + seed) * 0.4 + bayer(x, wy) * 0.08;
        let c = opts.color && opts.color(x, wy, d, n);
        if (c === undefined || c === null) {
          if (kind === 'dry') {
            c = n > 0.62 ? t1 : n > 0.4 ? t2 : t3;
            if (Math.abs(vnoise(x * 0.09, wy * 0.22, 31 + seed) - 0.5) < 0.025 && d > 6) c = PAL.terra[4]; // cracks
            if (d < 1) c = t0;
          } else if (kind === 'damp') {
            c = n > 0.55 ? t2 : t3;
            if (h2(x, wy) < 0.04) c = G[4];
          } else {
            c = n > 0.6 ? G[2] : n > 0.33 ? G[3] : G[4];
            if (d < 2) c = G[1];
            else if (h2(x, wy) < 0.06) c = G[1];
            else if (h2(x, wy + 1) < 0.06) c = G[2];
            else if (h2(x + 1, wy) < 0.03) c = G[5];
          }
        }
        L.put(x, y, c);
      }
  };

  // A band of hills along the top of layer L. far: hazy blue distance. opts.phase and opts.ripple
  // shape the skyline; opts.color(x, y) colours near hills (green by default).
  D.paintHills = function (L, far, opts) {
    opts = opts || {};
    const phase = opts.phase || 0, ripple = opts.ripple || (far ? 0.037 : 0.06);
    for (let x = 0; x < L.w; x++) {
      const top = far
        ? Math.round(30 - 14 * Math.max(0, Math.sin(x * 0.01 + phase)) - 6 * Math.sin(x * ripple))
        : Math.round((opts.height || 26) - 8 * Math.sin(x * 0.018 + phase) - 4 * Math.sin(x * ripple));
      for (let y = top; y < L.h; y++)
        L.put(x, y, far ? (y < top + 2 ? PAL.blue[1] : PAL.blue[2])
          : opts.color ? opts.color(x, y) : vnoise(x * 0.08, y * 0.2, 5) > 0.55 ? PAL.green[3] : PAL.green[4]);
    }
  };

  // Moves someone toward world x = target, at a walking pace (distance / pace seconds, within
  // [min, max]). mem keeps their last position between frames. Returns { x, walking, dir }.
  D.walk = function (s, mem, key, target, opts) {
    opts = opts || {};
    const last = mem[`${key}Target`] === undefined ? target : mem[`${key}Target`];
    const x = s.track(`${key}X`, target, clamp(Math.abs(last - target) / (opts.pace || 50), opts.min || 1.5, opts.max || 5));
    mem[`${key}Target`] = target;
    // a skip that settled them in their new place is an arrival, not a step
    const settled = s.settleAt !== undefined && mem[`${key}Seen`] !== undefined && mem[`${key}Seen`] < s.settleAt;
    const walking = mem[key] !== undefined && !settled && Math.abs(x - mem[key]) > 0.02;
    mem[key] = x; mem[`${key}Seen`] = s.now;
    return { x, walking, dir: Math.sign(target - x) };
  };

  // Draws a scene's people. cast: { key: { x, dir, pose, ...D.person options } } for whoever is in the
  // picture now; anyone missing dissolves away, anyone new dissolves in where they first stand
  // (start[key]), and anyone whose x changes walks there (walking while moving, whatever pose they are
  // headed for, so nothing slides). A cast entry may set `person` (a D.PEOPLE name, when several people
  // share one look), `scale` (drawn that many times larger), `y` (feet row, overriding o.feet) and
  // `backward` (keeps facing `dir` while walking the other way).
  // o: feet(x) (ground row at x), walk(key) (D.walk options), fade (seconds). Returns where each is.
  D.drawCast = function (f, s, mem, cast, start, o) {
    o = o || {};
    const t = s.now, at = {};
    const keys = Object.keys(start).sort((a, b) => (cast[a]?.z ?? cast[a]?.x ?? 0) - (cast[b]?.z ?? cast[b]?.x ?? 0));
    for (const key of keys) {
      const want = cast[key];
      const shown = s.track(`${key}Shown`, want ? 1 : 0, (want && want.fade) || o.fade || 1.6);
      const step = D.walk(s, mem, key, want ? want.x : mem[`${key}Target`] ?? start[key], (o.walk && o.walk(key)) || {});
      if (!want || shown <= 0.01) continue;
      const who = want.person || key, x = Math.round(step.x), y = want.y ?? (o.feet ? o.feet(x) : 240);
      const pose = step.walking ? 'walk' : want.pose || 'stand';
      const opts = { ...want, who, pose, dir: step.walking && !want.backward ? step.dir || want.dir : want.dir, frame: t * 4 + key.length,
        blink: want.blink || ((t + key.length * 0.7) % 4.6) < 0.12, wind: Math.sin(t * 0.9) * (o.wind ?? 0.6) };
      if (step.walking && want.hold !== 'baby') opts.hand = null;
      const P = f.at(1, { reveal: shown });
      D.person(want.scale ? D.scaled(P, x, y, want.scale) : P, x, y, opts);
      at[key] = { x: step.x, y, walking: step.walking };
    }
    return at;
  };

  // A painter that draws k times larger around the anchor (ax, ay), which stays put.
  D.scaled = function (P, ax, ay, k) {
    const S = {
      put(x, y, c) { for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) P.put(ax + (x - ax) * k + i, ay + (y - ay) * k + j - (k - 1), c); },
      glow(x, y, c, a) { for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) P.glow(ax + (x - ax) * k + i, ay + (y - ay) * k + j - (k - 1), c, a); },
    };
    if (P.as) S.as = (name) => D.scaled(P.as(name), ax, ay, k);
    return D.shapes(S);
  };

  // ---- shared props and water

  // The ark (Genesis 6:14-16): about two and a half people tall and 280 pixels long, so it dwarfs the
  // family while keeping a barge's shape. Keel along the bottom row. stage: 'frame' (keel, ribs and
  // scaffold), 'planked' (bare gopher-wood boards) or 'pitched' (finished: pitch within and without,
  // roof, a window a cubit high under it, a door in the side, three storeys). D.ARK.door is the door's
  // rectangle within the layer, for scenes that open and shut it.
  D.ARK = { w: 280, h: 64, door: [176, 32, 14, 22] };
  D.paintArk = function (L, stage) {
    const W = PAL.wood, Wd = L.w, keel = L.h - 1, hullTop = 20;
    const inside = (x, y) => x >= 8 - (y - hullTop) * 0.25 + 6 && x <= Wd - 6 - (y - hullTop) * 0.12;
    if (stage === 'frame') {
      for (let x = 10; x < Wd - 6; x++) { L.put(x, keel, W[3]); L.put(x, keel - 1, W[2]); }
      for (let x = 14; x < Wd - 10; x += 12) for (let y = hullTop; y < keel; y++) L.put(x + Math.round((y - hullTop) * 0.1), y, (y + x) % 7 ? W[1] : W[2]);
      for (let x = 14; x < Wd - 10; x++) { L.put(x, hullTop, W[2]); L.put(x, hullTop + 15, W[2]); }
      for (let x = 4; x < Wd; x += 34) for (let y = 6; y < keel; y++) L.put(x, y, W[3]); // scaffold poles
      for (let x = 4; x < Wd - 30; x += 34) for (let k = 0; k < 30; k++) L.put(x + k, 6 + (k % 2), W[3]);
      return;
    }
    const pitched = stage === 'pitched', storeys = [hullTop + 14, hullTop + 29];
    for (let y = hullTop; y <= keel; y++)
      for (let x = 0; x < Wd; x++) {
        if (!inside(x, y)) continue;
        const board = (y - hullTop) % 4 === 3, storey = storeys.includes(y), n = vnoise(x * 0.25, y * 0.5, 61);
        L.put(x, y, pitched ? (storey ? 0x4a3a30 : board ? 0x241c1c : n > 0.62 ? 0x4a3a30 : 0x362a26) : storey ? W[2] : board ? W[1] : n > 0.6 ? W[0] : W[1]);
      }
    if (!pitched) return;
    // roof, and the window band beneath it
    for (let y = 4; y < hullTop; y++) {
      const inset = 16 + (hullTop - y) * 1.8;
      for (let x = Math.round(inset); x < Wd - inset + 6; x++) L.put(x, y, y >= hullTop - 3 ? (x % 5 ? 0x1a1414 : W[2]) : y === 4 ? W[1] : (x + y) % 6 ? W[2] : W[3]);
    }
    const [dx, dy, dw, dh] = D.ARK.door;
    for (let y = dy; y < dy + dh; y++) for (let x = dx; x < dx + dw; x++) L.put(x, y, x === dx || x === dx + dw - 1 || y === dy ? W[1] : (x - dx) % 4 === 0 ? W[3] : W[2]);
  };

  // Heavy clouds: a bank of billows, lit on top and dark beneath, transparent around them.
  D.paintClouds = function (L, seed, cols) {
    cols = cols || [PAL.stone[2], PAL.stone[3], PAL.stone[4], 0x3a3440];
    for (let i = 0; i < L.w / 14; i++) {
      const cx = 10 + i * 14 + h2(i, seed) * 10, r = 8 + h2(i, seed + 1) * 12, cy = L.h - 4 - r * 0.7;
      L.ellipse(cx, cy, r * 1.4, r, (x, y) => {
        const up = (cy - y) / r, n = vnoise(x * 0.15, y * 0.2, seed + 2) * 0.3 + (bayer(x, y) - 0.5) * 0.15;
        return up + n > 0.45 ? cols[0] : up + n > 0 ? cols[1] : up + n > -0.4 ? cols[2] : cols[3];
      });
    }
  };

  // Open water from world row `top` down to the bottom of the frame, across the whole view, moving,
  // reflecting what stands above it. cols: [crest, light, mid, deep]; rough: 0 calm .. 1 storm.
  D.drawSea = function (f, t, top, cols, rough) {
    const P = f.at(1), y0 = Math.max(0, Math.floor(top));
    const x0 = Math.floor(f.camX) - 2, x1 = x0 + f.W + 4;
    const C = cols.map(rgb), crest = 0.62 - rough * 0.25;
    // two sine waves along each row, stepped by rotation instead of a sin() per pixel: this runs
    // over a third of the frame every frame
    const r1 = [Math.cos(0.09), Math.sin(0.09)], r2 = [Math.cos(0.023), Math.sin(0.023)];
    for (let y = y0; y < 270; y++) {
      const deep = (y - top) / Math.max(1, 270 - top);
      // each row has its own phase, so crests read as horizontal dashes, not diagonal hatching
      const row = h2(y, 7) * 6.3, a1 = x0 * 0.09 + t * (1.2 + rough * 2) * (h2(y, 8) > 0.5 ? 1 : -1) + row, a2 = x0 * 0.023 - t * 0.5 + row * 0.7;
      let s1 = Math.sin(a1), c1 = Math.cos(a1), s2 = Math.sin(a2), c2 = Math.cos(a2);
      const base = deep < 0.2 ? C[1] : deep < 0.55 ? C[2] : C[3], lit = deep < 0.5 ? C[0] : C[1];
      for (let x = x0; x < x1; x++) {
        P.put(x, y, y === y0 ? C[0] : s1 * s2 > crest ? lit : base);
        const n1 = s1 * r1[0] + c1 * r1[1]; c1 = c1 * r1[0] - s1 * r1[1]; s1 = n1;
        const n2 = s2 * r2[0] + c2 * r2[1]; c2 = c2 * r2[0] - s2 * r2[1]; s2 = n2;
      }
    }
    f.water(x0, y0, x1, 270, y0, 1);
  };
})(globalThis.Diorama);
