// Land, sky and dwellings with depth, for scenes that each need their own place. Everything here
// takes the shape of the place as an argument (a skyline, a palette, a texture); nothing has a default
// look, so two scenes that use the same function don't come out alike unless they ask for the same thing.
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, noise1, bayer, clamp, rgb, mixc } = D;

  const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y)), 0, cols.length - 1)];
  const rowAt = (line, x) => (typeof line === 'function' ? Math.round(line(x)) : line);

  // A skyline: base row, height of the relief, how long its swells are, how broken its edge is (0..1).
  D.ridge = (seed, base, height, length, rough) => (x) => {
    const r = rough === undefined ? 0.4 : rough;
    return base - height * (noise1(x / length, seed) * (1 - r * 0.5) + noise1(x / (length * 0.31), seed + 1) * r * 0.4 + noise1(x / (length * 0.09), seed + 2) * r * 0.14);
  };

  // ---- ground

  const MARKS = {
    grass(L, x, y, s, [hi, , lo], i) {
      if (s < 2) { L.put(x, y, i % 3 ? hi : lo); return; }
      for (let b = -1; b <= (s > 3 ? 2 : 1); b++) {
        const tall = s + Math.floor(h2(i, b) * 3) - Math.abs(b);
        for (let j = 0; j < tall; j++) L.put(x + b * 1.4 + (j > 2 ? b : 0), y - j, j > tall - 2 ? hi : b > 0 ? hi : lo);
      }
    },
    stone(L, x, y, s, [hi, mid, lo], i) {
      if (s < 2) { L.put(x, y, hi); L.put(x + 1, y, lo); return; }
      const w = s + Math.floor(h2(i, 5) * s);
      for (let j = 0; j < s; j++) { const half = w * Math.sqrt(1 - (1 - (j + 1) / (s + 0.5)) ** 2); for (let d = -half; d <= half; d++) L.put(x + d, y - s + 1 + j, j === 0 || d < -half + 1.5 ? hi : d > half - 2 || j === s - 1 ? lo : mid); }
    },
    ripple(L, x, y, s, [hi, , lo], i) {
      const w = 3 + s * (3 + Math.floor(h2(i, 5) * 5));
      for (let d = 0; d < w; d++) { const dy = Math.round(Math.sin((d / w) * Math.PI) * -s * 0.4); L.put(x + d, y + dy, hi); if (s > 1) L.put(x + d + 1, y + dy + 1, lo); }
    },
    crack(L, x, y, s, [, , lo], i) {
      for (let d = 0, yy = y; d < 4 + s * 7; d++) { if (h2(i, d) < 0.3) yy += h2(d, i) < 0.5 ? -1 : 1; L.put(x + d, yy, lo); if (s > 3 && d % 11 === 5) for (let j = 1; j < s; j++) L.put(x + d + (j >> 1), yy + j, lo); }
    },
    clod(L, x, y, s, [hi, , lo]) { for (let d = 0; d <= s; d++) { L.put(x + d, y, hi); L.put(x + d, y + 1, lo); } },
  };

  // Ground running away from the viewer, into layer L whose row 0 is world row o.top.
  //   line   the row where this ground begins: a number, or x => row for land that rises and falls
  //   cols   colours from far to near (4 to 7): pale and hazy first, rich last. Or (x, worldRow) => such a list
  //   marks  [[kind, how many per 1000 pixels, [light, mid, dark], (x, worldRow) => whether here], ...] of grass, stone, ripple, crack, clod;
  //          they grow toward the viewer, which is what makes the ground lie flat
  //   swell  how strongly long low rises show (default 1); bottom: the nearest row (default 270)
  //   over   (x, worldRow, p) => a colour to use instead (a road, a field, a bank), p running 0 far to 1 near;
  //          false leaves the pixel empty, so the land can end in a shoreline with D.drawSea drawn before it
  D.paintLand = function (L, o) {
    const top = o.top || 0, bottom = o.bottom || 270, seed = o.seed || 1, swell = o.swell === undefined ? 1 : o.swell;
    const near = (x, wy) => clamp((wy - rowAt(o.line, x)) / Math.max(1, bottom - rowAt(o.line, x)), 0, 1);
    for (let x = 0; x < L.w; x++) {
      const start = rowAt(o.line, x);
      for (let wy = Math.max(top, start); wy < top + L.h; wy++) {
        const d = wy - start, p = clamp(d / Math.max(1, bottom - start), 0, 1);
        let c = o.over && o.over(x, wy, p);
        if (c === false) continue;
        if (c === undefined || c === null) {
          // long rises, drawn out sideways far away and opening up toward the viewer
          const n = vnoise(x / (26 + p * 60), Math.log(d + 5) * 4, seed) - 0.5, fine = vnoise(x / (5 + p * 12), Math.log(d + 4) * 11, seed + 1) - 0.5;
          const cols = typeof o.cols === 'function' ? o.cols(x, wy) : o.cols;
          c = pick(cols, Math.pow(p, 0.75) * (cols.length - 1.2) + (n * 2.2 + fine * 0.9) * swell * (0.35 + p) - 0.1, x, wy);
        }
        L.put(x, wy - top, c);
      }
    }
    for (const [m, [kind, per, cols, here]] of (o.marks || []).entries()) {
      const count = (L.w * (bottom - top) * per) / 1000;
      for (let i = 0; i < count; i++) {
        const x = Math.floor(h2(i, seed + m * 7 + 3) * L.w), start = rowAt(o.line, x);
        const wy = Math.round(start + 2 + Math.pow(h2(i, seed + m * 7 + 4), 0.8) * (bottom - start - 2)), p = near(x, wy);
        const own = o.over && o.over(x, wy, p);
        if (own || own === false || (here && !here(x, wy))) continue;
        MARKS[kind](L, x, wy - top, 1 + Math.floor(p * 3.6), cols, i);
      }
    }
  };

  // A trodden way, for paintLand's `over`: its colour at (x, worldRow), or null off it. mid: the row it
  // runs along at x; half: how wide there; cols [light, dark]. Its edges are ragged and it wears thin.
  D.trail = function (x, wy, mid, half, cols, seed) {
    const d = Math.abs(wy - mid) / half + (vnoise(x / 11, wy / 2.5, seed) - 0.5) * 1.1;
    if (d > 1 || (d > 0.75 && bayer(x, wy) < (d - 0.75) * 4)) return null;
    return vnoise(x / 24, wy / 2, seed + 1) > 0.45 ? cols[0] : cols[1];
  };

  // ---- mountains

  // Mountains with lit and shaded faces and gullies running down them, filling L below o.ridge(x) (a
  // layer row). cols: [lit, mid, shade, deep]. light: which side the sun is on (-1 left, 1 right).
  // grain: the width of a spur in pixels. foot: a haze colour the base fades into; strata: band height
  // for layered rock; snow: rows of snow below the ridge.
  D.paintRange = function (L, o) {
    const seed = o.seed || 1, g = o.grain || 18, light = o.light || -1;
    const H = (x, d) => { const n = vnoise((x + d * 0.35 * light) / g, d / (g * 2.6), seed), m = vnoise(x / (g * 0.4), d / g, seed + 1); return Math.abs(n - 0.5) * 2 + m * 0.35; };
    for (let x = 0; x < L.w; x++) {
      const top = Math.round(o.ridge(x)), slope = (o.ridge(x + 3) - o.ridge(x - 3)) / 6;
      for (let y = Math.max(0, top); y < L.h; y++) {
        const d = y - top, face = (H(x + 2, d) - H(x - 2, d)) * light * -2.4 + slope * light * -0.9 * Math.exp(-d / (g * 3));
        let tone = 1.2 - face * 1.5 + d * 0.004;
        if (o.strata) { const bed = y + (vnoise(x / 46, 4, seed + 5) - 0.5) * o.strata * 1.6, n = Math.floor(bed / o.strata); tone = tone * 0.75 + 0.1 + h2(n, seed) * 1.1 + (D.mod(bed, o.strata) < 1.3 ? 0.8 : 0); }
        let c = pick(o.cols, tone, x, y);
        if (d < 2 && slope * light <= 0.15) c = o.cols[0];
        if (o.snow && d < o.snow * (0.5 + vnoise(x / 7, 3, seed) * 0.9)) c = tone > 1.5 ? PAL.blue[1] : PAL.cream;
        if (o.foot && (y / L.h - 0.55) * 1.9 > bayer(x, y)) c = o.foot;
        L.put(x, y, c);
      }
    }
  };

  // ---- sky

  // The sun: a disc with light around it, dimmed by o.veil (0 clear .. 1 behind thick cloud). Also tells
  // the painters where shadows fall. Give it screen coordinates, in every frame, before the land.
  // The halo's strength at each offset, worked out once per size: a big sun is too many pixels to redo each frame.
  const halos = new Map();
  function haloTable(r, halo, veil) {
    const key = `${r}|${halo}|${veil.toFixed(2)}`;
    if (halos.has(key)) return halos.get(key);
    const side = halo * 2 + 1, a = new Float32Array(side * side);
    for (let dy = -halo; dy <= halo; dy++) for (let dx = -halo; dx <= halo; dx++) {
      const d = Math.hypot(dx, dy), i = (dy + halo) * side + dx + halo;
      a[i] = d <= r ? -1 : d < halo ? Math.pow(1 - (d - r) / (halo - r), 2.4) * 0.6 * (1 - veil * 0.7) : 0;
    }
    if (halos.size > 40) halos.clear();
    halos.set(key, a);
    return a;
  }
  D.shine = function (f, x, y, o) {
    o = o || {};
    const veil = o.veil || 0, r = o.r || 8, cols = o.cols || [PAL.honey[0], PAL.honey[1]], halo = Math.round((o.halo || 46) * (1 - veil * 0.5));
    f.sunAt = [x, y, 1 - veil];
    x = Math.round(x); y = Math.round(y);
    const table = haloTable(r, halo, veil), side = halo * 2 + 1;
    for (let dy = Math.max(-halo, -y); dy <= halo && y + dy < f.H; dy++) for (let dx = Math.max(-halo, -x); dx <= halo && x + dx < f.W; dx++) {
      const a = table[(dy + halo) * side + dx + halo];
      if (a < 0) f.blendSky(x + dx, y + dy, Math.hypot(dx, dy) < r - 2 ? cols[0] : cols[1], 1 - veil * 0.85);
      else if (a > 0) { const k = a + (bayer(x + dx, y + dy) - 0.5) * 0.07; if (k > 0.02) f.blendSky(x + dx, y + dy, cols[1], k); }
    }
  };

  // No sun to cast a shadow: things still darken the ground they stand on.
  D.overcast = function (f) { f.sunAt = [240, 0, 0]; };

  // The moon at (x, y) on the screen: phase 0 new, 0.2 a thin crescent, 0.5 half, 1 full.
  D.moon = function (f, x, y, phase, r) {
    r = r || 7;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (Math.hypot(dx, dy) <= r && (phase >= 1 || Math.hypot(dx + phase * r * 2, dy) > r)) f.blendSky(x + dx, y + dy, vnoise((dx / r) * 3 + 0.4, (dy / r) * 3 + dx / r, 9) > 0.64 ? 0xe2dccc : PAL.cream, 0.95);
    for (let dy = -30; dy <= 30; dy++) for (let dx = -30; dx <= 30; dx++) { const d = Math.hypot(dx, dy); if (d > r && d < 30 && (1 - d / 30) * 0.5 > bayer(Math.round(x + dx), Math.round(y + dy))) f.blendSky(x + dx, y + dy, PAL.blue[2], 0.2); }
  };

  // Clouds into a layer, transparent around them. cols: light to dark. style:
  //   'cumulus' fair-weather heaps with flat bases; 'cirrus' high combed streaks; 'bars' long level bars
  //   of evening cloud; 'scales' a mackerel sky. cover: 0..1
  D.paintCloud = function (L, style, seed, cols, cover) {
    cover = cover === undefined ? 0.5 : cover;
    if (style === 'cumulus') {
      const n = Math.max(1, Math.round((L.w / 110) * cover * 2));
      for (let i = 0; i < n; i++) {
        const cx = ((i + 0.2 + h2(i, seed) * 0.6) / n) * L.w, size = 0.55 + h2(i, seed + 1) * 0.6, base = L.h - 3 - h2(i, seed + 2) * L.h * 0.35;
        const lumps = [];
        for (let j = 0; j < 7; j++) { const u = j / 6 - 0.5; lumps.push([cx + u * 62 * size, base - (0.25 - u * u) * 46 * size * (0.7 + h2(i * 9 + j, seed) * 0.6), (7 + (0.3 - u * u) * 30) * size * (0.8 + h2(i * 7 + j, seed + 3) * 0.4)]); }
        for (let y = 0; y < base; y++) for (let x = Math.floor(cx - 50 * size); x < cx + 50 * size; x++) {
          let best = 0, up = 0;
          for (const [lx, ly, r] of lumps) { const d = 1 - Math.hypot(x - lx, (y - ly) * 1.15) / r; if (d > best) { best = d; up = (ly - y) / r - (x - lx) / r * 0.35; } }
          if (best > 0) L.put(x, y, pick(cols, 1.1 - up * 1.5 + ((y - base) / (30 * size) + 1) * 0.9, x, y));
        }
      }
      return;
    }
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
      const edge = Math.min(1, Math.min(y, L.h - 1 - y) / (L.h * 0.25), Math.min(x, L.w - 1 - x) / 70);
      let v;
      if (style === 'cirrus') v = vnoise((x + y * 2.2) / 60, (y - x * 0.06) / 3.2, seed) * 0.62 + vnoise((x + y) / 150, y / 22, seed + 1) * 0.5;
      else if (style === 'bars') v = vnoise(x / 95, y / 3.4, seed) * 0.62 + vnoise(x / 26, y / 2, seed + 1) * 0.14 + vnoise(x / 220, y / 16, seed + 2) * 0.36;
      else v = (0.5 + 0.5 * Math.sin(x / 5 + vnoise(x / 30, y / 12, seed) * 7) * Math.sin(y / 2.6 + vnoise(x / 24, y / 20, seed + 1) * 5)) * 0.45 + vnoise(x / 120, y / 20, seed + 2) * 0.68;
      const d = (v * edge - (1 - cover * 0.75)) * 6;
      if (d > bayer(x, y)) L.put(x, y, pick(cols, (cols.length - 1) * (1 - clamp(d / 2.2, 0, 1)) * 0.9, x, y));
    }
  };

  // Draws a cloud layer drifting at `speed` pixels a second, wrapped round so it never runs out however
  // long a verse is left open. opts: as f.layer, x being where it starts.
  D.drift = function (f, t, L, depth, speed, opts) {
    const span = L.w - 100; // cloud layers fade out at their ends, so neighbours overlap there
    const at = D.mod((opts.x || 0) + t * speed - f.camX * depth, span) - L.w;
    for (let x = at; x < f.W; x += span) f.layer(L, depth, { ...opts, x: Math.round(x + f.camX * depth) });
  };

  // ---- dwellings

  // A woven goat-hair tent seen from its open long side: a low roof slung over poles, guy ropes, a dark
  // inside with a lit edge. Base is the bottom row. o: w, h, poles, cols [light, mid, dark], stripe colour,
  // shut (the front curtain let down), open: [from, to] as fractions of the width.
  D.paintTent = function (k, o) {
    const w = o.w || 84, h = o.h || 36, poles = o.poles || 3, pad = 12, [c0, c1, c2] = o.cols || [PAL.wood[2], PAL.wood[3], PAL.wood[4]];
    const L = k.layer(w + pad * 2, h + 4), base = L.h - 1, eave = Math.round(h * 0.56);
    const roof = (x) => { const u = (x / w) * (poles - 1), near = Math.abs(u - Math.round(u)) * 2; return Math.round(base - h + near * near * h * 0.12 + Math.abs(x / w - 0.5) ** 2 * h * 0.8); };
    const [o0, o1] = o.open || [0.12, 0.88];
    for (let x = 0; x < w; x++) {
      const top = roof(x), edge = Math.round(base - eave + Math.abs(Math.sin((x / w) * (poles - 1) * Math.PI)) * 3);
      for (let y = top; y <= base; y++) {
        const front = y > edge, gap = front && x > w * o0 && x < w * o1 && !o.shut;
        let c;
        if (!front) c = y - top < 2 ? c0 : o.stripe && Math.floor((y - top) / 4) % 3 === 1 ? o.stripe : (x + (y - top) * 0.6) % 9 < 1 ? c2 : y > edge - 2 ? c2 : c1;
        else if (gap) c = y > base - 2 ? c2 : mixc(0x140e10, c2, clamp((y - edge) / 30, 0, 0.5));
        else c = (x + Math.sin(y * 0.5)) % 6 < 2 ? c2 : c1;
        L.put(x + pad, y, c);
      }
    }
    for (let i = 0; i < poles; i++) { const x = pad + Math.round((i / (poles - 1)) * (w - 1)); for (let y = base - eave; y <= base; y++) L.put(x, y, PAL.wood[1]); L.put(x, roof((x - pad)) - 1, PAL.wood[0]); L.put(x, roof(x - pad) - 2, PAL.wood[1]); }
    for (const [ex, dir] of [[pad, -1], [pad + w - 1, 1]]) L.line(ex, base - eave - 2, ex + dir * (pad - 1), base, PAL.sand[2]);
    return L;
  };

  // A flat-roofed house: a lit front and a shaded side, plaster or brick, a door, small high windows, a
  // parapet, beam ends. o: w, h, side (width of the shaded side, negative for the left), cols [light, mid,
  // dark, darkest], brick, door (x, or null), doorH, windows [[x, y], ...], lit (windows glow).
  D.paintHouse = function (L, x0, base, o) {
    const { w, h } = o, side = o.side === undefined ? Math.round(w * 0.22) : o.side, [c0, c1, c2, c3] = o.cols, top = base - h, seed = o.seed || x0;
    for (let y = top; y <= base; y++) {
      for (let x = 0; x < w; x++) {
        const n = vnoise((x0 + x) / 6, y / 3.5, seed), worn = (y - top) / h;
        let c = pick([c0, c1, c2], 0.15 + n * 0.75 + worn * 0.55, x, y);
        if (o.brick && ((y - top) % 4 === 3 || (x + (Math.floor((y - top) / 4) % 2) * 4) % 8 === 7)) c = n > 0.35 ? c2 : c1;
        if (y - top < 1) c = c0; else if (y - top === 3) c = c2;
        L.put(x0 + x, y, c);
      }
      for (let x = 0; x < Math.abs(side); x++) if (y >= top + x * 0.3) L.put(side > 0 ? x0 + w + x : x0 - 1 - x, y, y - top < 2 ? c2 : bayer(x, y) < 0.14 ? c2 : c3);
    }
    if (o.beams !== false) for (let x = 4; x < w - 2; x += 7) { L.put(x0 + x, top + 5, PAL.wood[3]); L.put(x0 + x + 1, top + 5, PAL.wood[3]); L.put(x0 + x + 1, top + 6, c2); }
    for (const [wx, wy] of o.windows || []) for (let y = 0; y < 5; y++) for (let x = 0; x < 4; x++) o.lit ? L.glow(x0 + wx + x, top + wy + y, [1, 0.72, 0.36], 0.8) : L.put(x0 + wx + x, top + wy + y, y === 0 ? PAL.wood[2] : PAL.wood[4]);
    if (o.door !== undefined && o.door !== null) {
      const dh = o.doorH || Math.min(26, h - 8), dw = 12;
      for (let y = 0; y < dh; y++) for (let x = 0; x < dw; x++) L.put(x0 + o.door + x, base - y, y >= dh - 2 ? PAL.wood[2] : x === 0 || x === dw - 1 ? c2 : 0x1e1418);
    }
  };

  // A crowd of houses climbing a slope, back rows first, each a different size. rise(x): how far above
  // the bottom row the back of the town stands at x.
  D.paintTown = function (L, o) {
    const rows = o.rows || 4, seed = o.seed || 1;
    for (let r = rows - 1; r >= 0; r--) {
      for (let x = o.x0 || 0, i = 0; x < (o.x1 || L.w); i++) {
        const w = 18 + Math.floor(h2(i, seed + r) * 22), h = 16 + Math.floor(h2(i, seed + r + 40) * 22) + (h2(i, seed + r + 80) > 0.85 ? 14 : 0);
        const base = Math.round(L.h - 1 - o.rise(x + w / 2) * (r / Math.max(1, rows - 1))), fade = (r / rows) * (o.haze === undefined ? 0.45 : o.haze);
        const own = h2(i * 3, seed + r + 60), cols = o.cols.map((c) => mixc(mixc(c, own < 0.5 ? 0xfff0d8 : 0xb06a48, Math.abs(own - 0.5) * 0.36), o.hazeCol || 0xe8d8c0, fade));
        const windows = []; for (let wx = 4; wx < w - 6; wx += 9) if (h2(i * 5 + wx, seed + r) > 0.35) windows.push([wx, 9]);
        D.paintHouse(L, x, base, { w, h, cols, windows, side: 4 + Math.floor(h2(i, seed + 9) * 4), beams: r < 2, door: r === 0 && h > 20 ? Math.floor(w / 2) - 5 : null, doorH: 15, seed: seed + i * 3 + r, lit: o.lit && h2(i, seed + r + 7) < o.lit });
        x += w + 2 + Math.floor(h2(i, seed + r + 20) * 6);
      }
    }
  };

  // ---- placing things

  // Draws layer L with its bottom centre at (x, y) on the ground, casting a shadow. opts: as f.layer, plus
  // flat: no shadow.
  D.place = function (f, L, x, y, opts) {
    opts = opts || {};
    const show = opts.reveal === undefined ? (opts.grow === undefined ? 1 : opts.grow) : opts.reveal;
    if (!opts.flat && show > 0.5) f.at(1).shadow(x, y, L.w * 0.3, L.h * 0.8);
    f.layer(L, opts.depth || 1, { ...opts, x: Math.round(x - L.w / 2), y: Math.round(y - L.h + 1) });
  };

  // Wind-blown bands of mist or dust lying across the land, after lighting: between screen rows y0 and y1.
  D.haze = function (f, t, y0, y1, color, a, speed) {
    if (a <= 0.01) return;
    const c = rgb(color);
    for (let y = y0; y < y1; y++) {
      const fall = Math.sin(((y - y0) / (y1 - y0)) * Math.PI);
      for (let x = 0; x < f.W; x++) if ((vnoise(x / 70 + t * (speed === undefined ? 0.06 : speed), y / 7, 77) * 1.5 - 0.35) * fall * a > bayer(x, y)) f.blend(x, y, c, 0.35);
    }
  };

  // A shaft of light coming down to (x, y) on the screen: soft-edged, wider below, drifting motes in it.
  // lean: how far it slants; spread: its half width at the bottom.
  D.shaft = function (f, t, x, y, k, o) {
    if (k <= 0.01) return;
    o = o || {};
    const spread = o.spread || 20, lean = o.lean || 0, col = rgb(o.color || PAL.honey[0]);
    for (let yy = 0; yy < y; yy++) {
      const u = yy / y, half = spread * (0.35 + 0.65 * u), cx = x + lean * (1 - u);
      for (let xx = Math.round(cx - half); xx <= cx + half; xx++) { const e = 1 - Math.abs(xx - cx) / half; if (Math.min(1, e * 1.6) * k * 0.85 * (0.45 + u * 0.55) > bayer(xx, yy)) f.blend(xx, yy, col, 0.2); }
    }
    for (let i = 0; i < 14; i++) { const u = (h2(i, 3) + t * 0.03) % 1, half = spread * (0.35 + 0.65 * u); f.add(x + lean * (1 - u) + Math.sin(t * 0.5 + i * 2) * half * 0.7, u * y, 0.5 * k, 0.45 * k, 0.28 * k); }
  };

  // Tongues of fire standing on (x, y): w wide, h tall, flickering. Draw with a painter so it can be named.
  D.fire = function (P, t, x, y, w, h, k) {
    k = k === undefined ? 1 : k;
    for (let dx = -w; dx <= w; dx++) {
      const lick = (noise1(t * 5 + dx * 0.35, dx * 3 + 11) * 0.65 + noise1(t * 11, dx * 7) * 0.35) * (1 - (dx / (w + 1)) ** 2);
      const tall = h * (0.25 + lick) * k;
      for (let j = 0; j < tall; j++) { const u = j / tall + Math.abs(dx) / (w + 1) * 0.5; P.glow(x + dx + Math.round(Math.sin(t * 6 + j * 0.5) * j * 0.06), y - j, u < 0.35 ? [1, 0.94, 0.66] : u < 0.75 ? [1, 0.72, 0.26] : u < 1.1 ? [0.96, 0.44, 0.14] : [0.72, 0.2, 0.1], k); }
    }
  };

  // Grass blowing over any land, in the box [x0, x1, y0, y1], taller toward the bottom, gusts crossing it.
  // cols: [catching the light, in shade]; o: count, seed, on: (x, y) => false where none grows (a path, a pool).
  D.windGrass = function (P, t, [x0, x1, y0, y1], cols, o) {
    const { count = 120, seed = 63, on } = o || {};
    for (let i = 0; i < count; i++) {
      const x = Math.round(x0 + h2(i, seed) * (x1 - x0)), y = Math.round(y0 + h2(i, seed + 1) * (y1 - y0));
      if (on && !on(x, y)) continue;
      const gust = Math.sin(t * 1.5 - x / 44), tall = 3 + (y - y0) / 14;
      for (let j = 0; j < tall; j++) P.put(Math.round(x + gust * 2 * (j / tall) ** 2), y - j, cols[gust > 0.4 ? 0 : 1]);
    }
  };

  // The pillar of the LORD, standing from row y0 down to y1 at x, w wide: billowing cloud, or fire as
  // o.fire goes to 1. o.dark: its left side is turned to darkness (Exodus 14:20). Draw with a painter.
  const CLOUD = [0xffffff, 0xeaf0f8, 0xc8d4e4, 0x9cacc8, 0x7888ac], DARK = [0x5c6080, 0x444862, 0x2e324a, 0x1c2036];
  const FLAME = [0xfffbe0, 0xffe690, 0xffb448, 0xf0702c, 0xbc4024].map(rgb);
  D.pillar = function (P, t, x, y0, y1, w, o) {
    o = o || {};
    for (let y = y0; y < y1; y++) {
      const half = w * (0.8 + vnoise(3, y / 15 + t * 0.4, 830) * 0.5 + clamp((y - y1 + 14) / 14, 0, 1) * 0.35);
      for (let dx = Math.round(-half * 1.3); dx <= half * 1.3; dx++) {
        const r = Math.abs(dx) / half, n = vnoise(dx / 9, y / 8 + t * 0.8, 831) * 0.65 + vnoise(dx / 3.6, y / 4 + t * 1.7, 832) * 0.35;
        if (r + (n - 0.5) * 0.9 > 1) continue;
        const grain = bayer(x + dx, y) * 0.8;
        if (o.dark && dx < (n - 0.6) * half) P.put(x + dx, y, DARK[clamp(Math.floor(0.4 + r * 2 + (0.5 - n) * 4 + grain), 0, 3)]);
        else if ((o.fire || 0) > bayer(x + dx + 1, y) * 0.98) P.glow(x + dx, y, FLAME[clamp(Math.floor(r * 2.4 + (0.5 - n) * 4 + grain), 0, 4)], 1);
        else P.put(x + dx, y, CLOUD[clamp(Math.floor(0.7 + (dx / half) * 1.3 + (0.5 - n) * 5 + grain), 0, 4)]);
      }
    }
  };
})(globalThis.Diorama);
