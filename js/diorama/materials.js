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
  // headed for, so nothing slides). `held: (P, x, y, dir) => ...` draws something in the front hand, wherever it
  // goes; the hand stays held out on the way. A cast entry may set `person` (a D.PEOPLE name, when several people
  // share one look), `scale` (drawn that many times larger), `y` (feet row, overriding o.feet) and
  // `backward` (keeps facing `dir` while walking the other way).
  // o: feet(x) (ground row at x), walk(key) (D.walk options), fade (seconds), spread (how many rows
  // people stand apart from front to back, so a group is a group and not a line). Returns where each is.
  const HELD_OUT = [7, -13];
  D.drawCast = function (f, s, mem, cast, start, o) {
    o = o || {};
    const t = s.now, at = {};
    const apart = (key) => (o.spread ? Math.round((D.h2(key.length * 31 + key.charCodeAt(0), key.charCodeAt(key.length - 1)) - 0.5) * o.spread) : 0);
    const order = (key) => cast[key]?.z ?? (o.spread ? (cast[key]?.y ?? 240) * 10000 + apart(key) * 10000 : 0) + (cast[key]?.x ?? 0);
    const keys = Object.keys(start).sort((a, b) => order(a) - order(b));
    for (const key of keys) {
      const want = cast[key];
      const shown = s.track(`${key}Shown`, want ? 1 : 0, (want && want.fade) || o.fade || 1.6);
      const step = D.walk(s, mem, key, want ? want.x : mem[`${key}Target`] ?? start[key], (o.walk && o.walk(key)) || {});
      if (!want || shown <= 0.01) continue;
      const who = want.person || key, x = Math.round(step.x), y = want.y ?? (o.feet ? o.feet(x) : 240) + apart(key);
      const pose = step.walking ? 'walk' : want.pose || 'stand';
      const opts = { ...want, who, pose, dir: step.walking && !want.backward ? step.dir || want.dir : want.dir, frame: t * 4 + key.length,
        blink: want.blink || ((t + key.length * 0.7) % 4.6) < 0.12, wind: Math.sin(t * 0.9) * (o.wind ?? 0.6) };
      if (want.held) opts.hand = want.hand || HELD_OUT;
      else if (step.walking && want.hold !== 'baby') opts.hand = null;
      const P = f.at(1, { reveal: shown });
      D.person(want.scale ? D.scaled(P, x, y, want.scale) : P, x, y, opts);
      if (want.held) D.drawHeld(P, x, y, opts);
      at[key] = { x: step.x, y, walking: step.walking };
    }
    return at;
  };

  // A painter that draws k times larger around the anchor (ax, ay), which stays put.
  D.scaled = function (P, ax, ay, k) {
    const S = {
      put(x, y, c) { if (typeof c === 'function') c = c(Math.round(x), Math.round(y)); for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) P.put(ax + (x - ax) * k + i, ay + (y - ay) * k + j - (k - 1), c); },
      glow(x, y, c, a) { for (let j = 0; j < k; j++) for (let i = 0; i < k; i++) P.glow(ax + (x - ax) * k + i, ay + (y - ay) * k + j - (k - 1), c, a); },
    };
    if (P.as) S.as = (name) => D.scaled(P.as(name), ax, ay, k);
    if (P.shadow) S.shadow = (x, y, half, tall) => P.shadow(ax + (x - ax) * k, ay + (y - ay) * k, half * k, tall * k);
    return D.shapes(S);
  };

  // The ark of the covenant on its poles, a priest before and behind, at (x, y), k times life size. still: the
  // bearers stand where they are.
  D.drawArk = function (f, t, x, y, dir, k, still) {
    const P = f.at(1), A = D.scaled(P, x, y, k).as('ark'), bob = still ? 0 : Math.floor(t * 4) % 2;
    for (const dx of [-11, 10]) D.person(D.scaled(P, x + dx * k, y, k), x + dx * k, y, { who: 'eleazar', figure: 'crowd', cloth: [0xfcf8ec, 0xe4dcc8, 0xb4aa98], turban: [0xfcf8ec, 0xc8bca8], dir, pose: still ? 'stand' : 'walk', frame: t * 5 + dx, hand: [2, -18] });
    A.rect(x - 15, y - 18 - bob, 31, 1, 0xd8a040); A.rect(x - 7, y - 25 - bob, 14, 8, 0xe8b040); A.rect(x - 7, y - 25 - bob, 14, 1, 0xfff0a8); A.rect(x - 7, y - 19 - bob, 14, 1, 0xa87028); A.rect(x - 6, y - 29 - bob, 2, 4, 0xffe48c); A.rect(x + 4, y - 29 - bob, 2, 4, 0xffe48c); A.rect(x - 4, y - 28 - bob, 3, 1, 0xffe48c); A.rect(x + 1, y - 28 - bob, 3, 1, 0xffe48c);
    f.light(x, y - 24 * k, 46 * k, 0.45, 1);
  };

  // Many people at once, each with a place of their own per verse: person(i) returns { x, y, pose, dir,
  // scale, who, ...person options }, or null for someone not in the picture. They walk to a new place over
  // dur seconds, dissolve in and out, and nearer ones are drawn over farther ones. Name them with
  // figure: 'crowd' (the default) so the lint lets them run off the frame.
  D.FOLK = ['amram', 'jochebed', 'shem', 'wife', 'lot', 'milcah', 'nahor', 'bilhah', 'jabal', 'daughter', 'japheth', 'zilpah', 'son', 'joanna', 'cainan', 'daughter2'];
  D.drawCrowd = function (f, s, mem, key, count, person, o) {
    o = o || {};
    const t = s.now, seen = (mem[`${key}Crowd`] = mem[`${key}Crowd`] || {}), out = [];
    for (let i = 0; i < count; i++) {
      const want = person(i), shown = s.track(`${key}${i}Shown`, want ? 1 : 0, o.fade || 1.6);
      if (want) seen[i] = want;
      const last = seen[i];
      if (!last || shown <= 0.01) continue;
      const [x, y] = s.track(`${key}${i}At`, [last.x, last.y], o.dur || 3);
      out.push({ i, last, shown, x, y, walking: Math.hypot(last.x - x, last.y - y) > 1.5 });
    }
    for (const { i, last, shown, x: ex, y: ey, walking } of out.sort((a, b) => a.y - b.y)) {
      const x = Math.round(ex), y = Math.round(ey), P = f.at(1, { reveal: shown });
      const opts = { who: D.FOLK[i % D.FOLK.length], figure: 'crowd', ...last,
        pose: walking ? 'walk' : last.pose || 'stand', dir: walking && Math.abs(last.x - x) > 2 ? Math.sign(last.x - x) : last.dir || 1,
        hand: last.held ? last.hand || HELD_OUT : walking ? null : last.hand,
        frame: t * 4 + i, blink: (t + i * 0.7) % 4.6 < 0.12, wind: Math.sin(t * 0.9 + i) * (o.wind ?? 0.4) };
      D.person(last.scale ? D.scaled(P, x, y, last.scale) : P, x, y, opts);
      if (last.held) D.drawHeld(P, x, y, opts);
    }
  };

  // Small movements for person i of a crowd, to spread into what they return: { x, y, ...D.idle(t, i, dir) }. Each in
  // their own time looks down or up, turns to a neighbour, or lifts a hand to speak.
  D.idle = function (t, i, dir) {
    const beat = (n, every, long) => { const at = D.mod(t + h2(i, n) * every, every); return at < long ? Math.sin((at / long) * Math.PI) : 0; };
    const lift = Math.min(1, beat(71, 9, 3) * 1.8), nod = beat(72, 7, 2.2) > 0.2, turned = beat(73, 13, 3.4) > 0;
    const rest = [1, -10], up = h2(i, 74) < 0.5 ? [4, -15] : [6, -14]; // to the chest, or held out
    return {
      dir: turned ? -(dir || 1) : dir || 1,
      look: nod ? (h2(i, 75) < 0.75 ? 'down' : 'up') : 'ahead',
      hand: lift > 0 ? rest.map((from, j) => Math.round(D.lerp(from, up[j], lift))) : null,
    };
  };

  // ---- shared props and water

  // The ark (Genesis 6:14-16): a great round-bellied hull, four people high, its planks sweeping up at
  // bow and stern. Keel along the bottom row. stage: 'frame' (keel, curved ribs and scaffold), 'planked'
  // (bare gopher-wood boards) or 'pitched' (finished: pitch within and without, a roofed house on the
  // deck, a window a cubit high under its eaves, a door in the side, three storeys). D.ARK.door is the
  // door's rectangle within the layer and D.ARK.window the window's row, for scenes that use them.
  D.ARK = { w: 290, h: 100, door: [184, 58, 18, 32], window: 23 };
  D.paintArk = function (L, stage) {
    const W = PAL.wood, w = L.w, keel = L.h - 1, deck = 30, mid = w / 2;
    const sheer = (x) => ((x - mid) / mid) ** 2 * 9; // how far the planks rise toward bow and stern
    const top = (x) => Math.round(deck - sheer(x)), half = (y) => mid - 3 - 30 * clamp((y - deck + 9) / (keel - deck + 9), 0, 1) ** 2.4;
    const inside = (x, y) => y >= top(x) && Math.abs(x - mid) <= half(y);
    if (stage === 'frame') {
      for (let x = 34; x < w - 34; x++) for (let j = 0; j < 4; j++) L.put(x, keel - j, j === 3 ? W[0] : W[2]);
      for (let i = -11; i <= 11; i++) for (let y = deck - 8; y < keel; y++) {
        const x = mid + (i / 11) * half(y);
        if (y >= top(x)) { L.put(x, y, i < 0 ? W[1] : W[2]); L.put(x + 1, y, W[0]); L.put(x + 2, y, W[3]); }
      }
      for (const dy of [0, 26, 48]) for (let x = 4; x < w - 4; x++) if (inside(x, deck + dy)) { L.put(x, deck + dy - Math.round(sheer(x)), W[0]); L.put(x, deck + dy - Math.round(sheer(x)) + 1, W[2]); }
      for (let x = 10; x < w; x += 45) { for (let y = 8; y < keel; y++) { L.put(x, y, W[3]); L.put(x + 1, y, W[2]); } for (const y of [24, 50, 74]) for (let j = 0; j < 38 && x + j < w; j++) L.put(x + j, y, W[2]); L.line(x, 74, x + 38, 50, W[3]); }
      return;
    }
    const cols = stage === 'pitched' ? [0x7a5c48, 0x5a4236, 0x40302c, 0x2c2022, 0x1e171a] : [0xe8c89c, 0xd0a67a, 0xb0865e, 0x8e6a4a, 0x6a4e3c];
    for (let y = 0; y <= keel; y++) for (let x = 0; x < w; x++) {
      if (!inside(x, y)) continue;
      const row = y + sheer(x) * (1 - (y - deck) / (keel - deck) * 0.6), plank = Math.floor(row / 5), u = (y - deck) / (keel - deck), side = (x - mid) / half(y);
      // light on the swell of the side, shadow under the belly and toward the stern
      let tone = 0.8 + Math.abs(u - 0.22) * 2.4 + Math.max(0, side) * 0.9 + (vnoise(x / 9 + plank * 5, plank, 61) - 0.5) * 1.1;
      if (Math.floor(row) % 5 === 4) tone += 1.2; // seams
      if ((x + plank * 37) % 58 === 0) tone += 1;
      if (Math.abs(row - deck - 26) < 1.2 || Math.abs(row - deck - 49) < 1.2) tone = 0.2 + Math.max(0, side); // the storeys' wales
      if (y - top(x) < 3) tone = 0;
      L.put(x, y, cols[clamp(Math.floor(tone + bayer(x, y) * 0.8), 0, 4)]);
    }
    if (stage !== 'pitched') return;
    for (let y = 2; y < deck; y++) {
      const ridge = 62 - (y - 2) * 1.5;
      if (y < 20) for (let x = Math.round(ridge); x < w - ridge; x++) L.put(x, y, y === 2 ? 0xb89470 : (x + y * 0.7) % 8 < 1 ? cols[2] : y > 17 ? cols[3] : bayer(x, y) * 0.9 + (y - 2) / 22 > 0.9 ? cols[1] : cols[0]);
      else for (let x = 42; x < w - 42; x++) if (y < top(x)) L.put(x, y, y >= 22 && y <= 25 && x % 9 > 1 ? 0x140e10 : x % 9 === 0 ? cols[0] : cols[2]);
    }
    const [dx, dy, dw, dh] = D.ARK.door;
    for (let y = dy; y < dy + dh; y++) for (let x = dx; x < dx + dw; x++) L.put(x, y, x < dx + 2 || x > dx + dw - 3 || y < dy + 2 ? 0xa07c5c : (y - dy) % 10 === 5 ? cols[3] : (x - dx) % 5 === 0 ? cols[2] : 0x7e6048);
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

  // A horse, `k` times life size, facing `d`, in three colours (lit, body, shade); `run` stretches it into a gallop.
  D.drawHorse = function (P, x, y, k, d, c, t, run) {
    P = P.as('horse'); const e = (dx, dy, rx, ry, q) => P.ellipse(x + d * dx * k, y + dy * k, rx * k, ry * k, q), g = run ? Math.sin(t * 9) : 0;
    for (const [lx, ph] of [[-7, 1], [-5, -1], [5, 1], [7, -1]]) P.line(x + d * lx * k, y - 9 * k, x + d * (lx + g * ph * 4) * k, y - (run && g * ph > 0.3 ? 2 : 0), ph > 0 ? c[1] : c[2], k + 1);
    e(0, -12, 9, 4.6, (px, py) => (py < y - 13 * k ? c[0] : py < y - 10 * k ? c[1] : c[2])); P.poly([[x + d * 5 * k, y - 15 * k], [x + d * 11 * k, y - 25 * k], [x + d * 15 * k, y - 23 * k], [x + d * 9.5 * k, y - 10 * k]], c[1]); P.poly([[x + d * 11 * k, y - 26 * k], [x + d * 14 * k, y - 26 * k], [x + d * 20 * k, y - 20 * k], [x + d * 18 * k, y - 18 * k], [x + d * 12 * k, y - 21 * k]], c[0]);
    P.line(x + d * 11 * k, y - 26 * k, x + d * 5 * k, y - 16 * k, 0x2c2428, k); P.line(x + d * 11.5 * k, y - 26 * k, x + d * 11 * k, y - 28 * k, c[0], 2); P.line(x - d * 8 * k, y - 14 * k, x - d * (run ? 15 : 11) * k, y - (run ? 13 : 5) * k, 0x2c2428, k); P.rect(Math.round(x + d * 14 * k), Math.round(y - 24 * k), 2, 2, 0x181418);
  };
})(globalThis.Diorama);
