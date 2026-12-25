// Pixel diorama engine. A scene is one continuous world that unfolds verse by verse:
// setup() paints its layers once, frame() composes them every frame from the reading state,
// post() adds light effects on top. Works in the browser and under Node.
(function (D) {
  'use strict';

  const W = 480, H = 270, N = W * H, TAU = Math.PI * 2;
  const mod = (a, n) => ((a % n) + n) % n;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);

  function hash(x) {
    x |= 0;
    x = Math.imul(x ^ (x >>> 16), 0x7feb352d);
    x = Math.imul(x ^ (x >>> 15), 0x846ca68b);
    x ^= x >>> 16;
    return (x >>> 0) / 4294967296;
  }
  const h2 = (a, b) => hash(Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663) ^ 0x5bd1e995);
  const h3 = (a, b, c) => hash(Math.imul(a | 0, 73856093) ^ Math.imul(b | 0, 19349663) ^ Math.imul(c | 0, 83492791));

  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
  const bayer = (x, y) => BAYER[((y & 3) << 2) | (x & 3)];

  function vnoise(x, y, seed) {
    const xi = Math.floor(x), yi = Math.floor(y), fx = x - xi, fy = y - yi;
    const u = fx * fx * (3 - 2 * fx), v = fy * fy * (3 - 2 * fy);
    const a = h3(xi, yi, seed), b = h3(xi + 1, yi, seed), c = h3(xi, yi + 1, seed), d = h3(xi + 1, yi + 1, seed);
    return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
  }
  function noise1(t, seed) {
    const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f);
    return h2(seed, i) * (1 - u) + h2(seed, i + 1) * u;
  }

  const hexCache = new Map();
  function rgb(c) {
    if (typeof c !== 'number') return c;
    let v = hexCache.get(c);
    if (!v) { v = [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255]; hexCache.set(c, v); }
    return v;
  }
  const mixc = (a, b, t) => { a = rgb(a); b = rgb(b); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; };

  // Shape helpers over any put(x, y, colour).
  function shapes(P) {
    const put = (x, y, c) => P.put(x, y, c);
    return Object.assign(P, {
      rect(x, y, w, h, c) { for (let j = Math.floor(y); j < y + h; j++) for (let k = Math.floor(x); k < x + w; k++) put(k, j, c); },
      ellipse(cx, cy, rx, ry, c) {
        for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) {
          const dy = (y - cy) / ry;
          if (Math.abs(dy) > 1) continue;
          const half = rx * Math.sqrt(1 - dy * dy);
          for (let x = Math.round(cx - half); x <= Math.round(cx + half); x++) put(x, y, c);
        }
      },
      poly(pts, c) {
        let minY = Infinity, maxY = -Infinity;
        for (const p of pts) { minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
        for (let y = Math.floor(minY); y <= Math.ceil(maxY); y++) {
          const sy = y + 0.5, xs = [];
          for (let i = 0; i < pts.length; i++) {
            const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length];
            if ((y0 <= sy && y1 > sy) || (y1 <= sy && y0 > sy)) xs.push(x0 + ((sy - y0) / (y1 - y0)) * (x1 - x0));
          }
          xs.sort((a, b) => a - b);
          for (let i = 0; i + 1 < xs.length; i += 2)
            for (let x = Math.ceil(xs[i] - 0.5); x <= Math.floor(xs[i + 1] - 0.5); x++) put(x, y, c);
        }
      },
      line(x0, y0, x1, y1, c, th) {
        const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1) * 1.5;
        for (let s = 0; s <= steps; s++) {
          const x = x0 + ((x1 - x0) * s) / steps, y = y0 + ((y1 - y0) * s) / steps;
          if (!th || th <= 1) put(Math.round(x), Math.round(y), c);
          else P.ellipse(x, y, th / 2, th / 2, c);
        }
      },
      sprite(rows, x, y, legend, flip) {
        rows.forEach((row, j) => {
          for (let i = 0; i < row.length; i++) {
            const c = legend[row[i]];
            if (c !== undefined && c !== null) put(flip ? x + row.length - 1 - i : x + i, y + j, c);
          }
        });
      },
    });
  }

  // A pre-painted image: albedo colour, emissive colour and coverage mask.
  class Layer {
    constructor(w, h) {
      this.w = w; this.h = h;
      this.alb = new Float32Array(w * h * 3);
      this.emis = new Float32Array(w * h * 3);
      this.mask = new Uint8Array(w * h);
      shapes(this);
    }
    put(x, y, c) {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      if (typeof c === 'function') c = c(x, y);
      if (c === undefined || c === null) return;
      c = rgb(c);
      const p = y * this.w + x, i = p * 3;
      this.alb[i] = c[0]; this.alb[i + 1] = c[1]; this.alb[i + 2] = c[2];
      this.emis[i] = this.emis[i + 1] = this.emis[i + 2] = 0;
      this.mask[p] = 1;
    }
    glow(x, y, c, k) {
      x = Math.round(x); y = Math.round(y);
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
      c = rgb(c); k = k === undefined ? 1 : k;
      const p = y * this.w + x, i = p * 3;
      this.alb[i] = this.alb[i + 1] = this.alb[i + 2] = 0;
      this.emis[i] = c[0] * k; this.emis[i + 1] = c[1] * k; this.emis[i + 2] = c[2] * k;
      this.mask[p] = 1;
    }
  }

  // Reading state: which verse is current, and smooth tracks that ease toward targets.
  // Tracks start at their first target (the world is simply there when you arrive)
  // and animate whenever the target changes, forward or backward.
  class State {
    constructor(refs) {
      this.refs = refs;
      this.order = new Map(refs.map((r, i) => [r, i]));
      this.index = 0; this.now = 0; this.verseStart = 0;
      this.tracks = new Map(); this.reachedAt = new Map();
    }
    // Reading on verse by verse plays each transition. Skipping even one verse settles everything at
    // once (with a crossfade), so nothing replays a verse the reader didn't see: no one slides across.
    goto(i, t) {
      if (i === this.index) return false;
      const jump = Math.abs(i - this.index) > 1;
      this.index = i; this.verseStart = t;
      if (jump) this.settleAt = t;
      return jump;
    }
    get cur() { return this.refs[this.index]; }
    get vt() { return this.now - this.verseStart; }
    pos(ref) {
      const i = this.order.get(ref);
      if (i === undefined) throw new Error(`verse ${ref} is not in this scene`);
      return i;
    }
    reached(ref) { return this.index >= this.pos(ref); }
    is(ref) { return this.index === this.pos(ref); }
    // Seconds since `ref` was reached; -1 before it. Verses passed before this page saw them count from now.
    since(ref) {
      if (!this.reached(ref)) { this.reachedAt.delete(ref); return -1; }
      if (!this.reachedAt.has(ref)) this.reachedAt.set(ref, this.index === this.pos(ref) ? this.verseStart : this.now);
      return this.now - this.reachedAt.get(ref);
    }
    // 0..1, easing in over `dur` seconds once `ref` is reached, and back out if you scroll above it.
    p(ref, dur) { return this.track(`p:${ref}`, this.reached(ref) ? 1 : 0, dur || 2); }
    track(key, target, dur) {
      const arr = Array.isArray(target);
      let tr = this.tracks.get(key);
      if (!tr) { tr = { from: target, to: target, t0: -1e9, dur, seen: this.now }; this.tracks.set(key, tr); }
      const same = arr ? tr.to.every((v, i) => v === target[i]) : tr.to === target;
      // first look at this track since a jump: be at the target at once, even if it was already on
      // its way there, so nothing finishes a move the reader skipped past
      const settle = this.settleAt !== undefined && tr.seen < this.settleAt;
      tr.seen = this.now;
      if (settle) { tr.from = target; tr.to = target; tr.t0 = this.now; tr.dur = dur; }
      else if (!same) { tr.from = this.value(tr); tr.to = target; tr.t0 = this.now; tr.dur = dur; }
      return this.value(tr);
    }
    value(tr) {
      const k = smooth(clamp((this.now - tr.t0) / tr.dur, 0, 1));
      return Array.isArray(tr.to) ? tr.to.map((v, i) => lerp(tr.from[i], v, k)) : lerp(tr.from, tr.to, k);
    }
  }

  const scenes = [];
  const scene = (def) => { scenes.push(def); return def; };

  class Stage {
    constructor() {
      this.alb = new Float32Array(N * 3);
      this.emis = new Float32Array(N * 3);
      this.mask = new Uint8Array(N);
      this.warm = new Float32Array(N);
      this.out = new Float32Array(N * 3);
      this.prev = new Float32Array(N * 3);
      this.snap = new Float32Array(N * 3);
      this.reflect = new Int16Array(N);
      this.shaded = new Uint8Array(N);
      this.vignette = new Float32Array(N);
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const dx = (x - W / 2) / (W / 2), dy = (y - H / 2) / (H / 2);
          this.vignette[y * W + x] = 1 - 0.22 * Math.pow(Math.min(1, (dx * dx + dy * dy) / 2), 1.4);
        }
      this.def = null;
      this.fadeStart = -10;
    }

    // refs: every verse of the scene's passage, in order ("1:1", "1:2", ...); index: the current one.
    show(def, refs, index, t) {
      if (def !== this.def) {
        if (this.def) { this.prev.set(this.out); this.fadeStart = t; }
        this.def = def;
        this.place = undefined;
        this.state = new State(refs);
        this.state.now = t;
        this.state.verseStart = t;
        this.state.index = index;
        this.assets = def.setup ? def.setup(api()) : {};
      }
      if (this.state.goto(index, t)) { this.prev.set(this.out); this.fadeStart = t; }
    }

    // Slides the picture that is fading out dx columns to the right and dy rows down, repeating its edge.
    shiftFade(dx, dy = 0) {
      if (!dx && !dy) return;
      const { prev } = this, old = prev.slice();
      for (let y = 0; y < H; y++) {
        const at = clamp(y - dy, 0, H - 1) * W * 3, row = old.subarray(at, at + W * 3);
        for (let x = 0; x < W; x++) { const from = clamp(x - dx, 0, W - 1) * 3, i = (y * W + x) * 3; prev[i] = row[from]; prev[i + 1] = row[from + 1]; prev[i + 2] = row[from + 2]; }
      }
    }

    render(t, rgba) {
      const s = this.state, def = this.def;
      s.now = t;
      this.mask.fill(0); this.emis.fill(0); this.reflect.fill(-1); this.shaded.fill(0);
      const f = frameApi(this, t);
      def.frame(f, s, this.assets);

      const warm = this.warm;
      warm.fill(0);
      for (const l of f.lights) addLight(warm, l.x, l.y, l.r, l.s, l.sq);

      const { alb, emis, mask, out } = this;
      const amb = f.ambient, wc = f.warmColor, wash = f.wash, keep = 1 - wash;
      for (let y = 0; y < H; y++)
        for (let x = 0; x < W; x++) {
          const p = y * W + x, i = p * 3;
          const wv = warm[p], b = bayer(x, y);
          if (mask[p]) {
            const q = Math.min(1.6, Math.floor(wv * 6 + b) / 6);
            const r = alb[i], g = alb[i + 1], bl = alb[i + 2], grey = (r + g + bl) / 3 * wash;
            out[i] = r * amb[0] + (r * keep + grey) * q * wc[0] + emis[i];
            out[i + 1] = g * amb[1] + (g * keep + grey) * q * wc[1] + emis[i + 1];
            out[i + 2] = bl * amb[2] + (bl * keep + grey) * q * wc[2] + emis[i + 2];
          } else {
            out[i] = alb[i] + emis[i]; out[i + 1] = alb[i + 1] + emis[i + 1]; out[i + 2] = alb[i + 2] + emis[i + 2];
          }
          // light hangs in the air a little around every source
          const a = Math.floor(wv * f.haze * 48 + b) / 48;
          out[i] += a * wc[0]; out[i + 1] += a * wc[1] * 0.8; out[i + 2] += a * wc[2] * 0.5;
        }

      if (f.hasWater) reflectWater(this, t);
      if (def.post) def.post(f, s, this.assets);
      this.figures = f.figures;
      this.seen = f.seen;

      const mix = clamp((t - this.fadeStart) / 0.9, 0, 1), prev = this.prev;
      for (let p = 0; p < N; p++) {
        const i = p * 3, o = p * 4, v = this.vignette[p];
        if (mix < 1) { out[i] = lerp(prev[i], out[i], mix); out[i + 1] = lerp(prev[i + 1], out[i + 1], mix); out[i + 2] = lerp(prev[i + 2], out[i + 2], mix); }
        rgba[o] = clamp(out[i] * v, 0, 1) * 255;
        rgba[o + 1] = clamp(out[i + 1] * v, 0, 1) * 255;
        rgba[o + 2] = clamp(out[i + 2] * v, 0, 1) * 255;
        rgba[o + 3] = 255;
      }
    }
  }

  function addLight(warm, x, y, r, s, sq) {
    if (s <= 0 || r <= 0) return;
    sq = sq || 1;
    const x0 = Math.max(0, Math.floor(x - r)), x1 = Math.min(W - 1, Math.ceil(x + r));
    const y0 = Math.max(0, Math.floor(y - r / sq)), y1 = Math.min(H - 1, Math.ceil(y + r / sq));
    const inv = 1 / r;
    for (let yy = y0; yy <= y1; yy++) {
      const dy = (yy - y) * sq;
      for (let xx = x0; xx <= x1; xx++) {
        const dx = xx - x, d2 = (dx * dx + dy * dy) * inv * inv;
        if (d2 < 1) { const k = 1 - Math.sqrt(d2); warm[yy * W + xx] += k * k * s; }
      }
    }
  }

  // Setup API: make layers to paint into.
  function api() {
    return { W, H, layer: (w, h) => new Layer(w || W, h || H) };
  }

  // Frame API: camera, sky, layers, painters at a parallax depth, lights, and post effects.
  function frameApi(stage, t) {
    const { alb, emis, mask, out } = stage;
    const f = {
      W, H, t, lights: [], figures: {}, seen: [], ambient: [1, 1, 1], warmColor: [1, 0.78, 0.5], haze: 0.08, camX: 0, camY: 0, hasWater: false,
      wash: 0, // how far point lights pull what they light toward their own colour (0: green grass by a fire turns lime)
      sunAt: null, // [screen x, screen y, strength]: set by D.shine and D.overcast; painters cast shadows from it
      camera(x, y) { f.camX = x; f.camY = y || 0; },
      // Says which place the story is in. When it changes, the frame so far fades into the new one, so a
      // scene can paint each of its places with its own horizon and camera instead of panning between them.
      place(name) {
        if (stage.place !== undefined && stage.place !== name) { stage.prev.set(out); stage.fadeStart = t; }
        stage.place = name;
      },
      sx(x, depth) { return Math.round(x - f.camX * (depth === undefined ? 1 : depth)); },
      sy(y, depth) { return Math.round(y - f.camY * (depth === undefined ? 1 : depth)); },

      // A vertical gradient through colours spaced evenly from the top down to `span`, gently dithered.
      sky(cols, span) {
        cols = cols.map(rgb);
        const n = cols.length - 1;
        span = span || H;
        for (let y = 0; y < H; y++) {
          const pos = clamp(y / span, 0, 1) * n, i = Math.min(Math.floor(pos), n - 1), k = pos - i;
          const c = mixc(cols[i], cols[i + 1], k);
          for (let x = 0; x < W; x++) {
            const p = (y * W + x) * 3, d = (bayer(x, y) - 0.5) / 40;
            alb[p] = c[0] + d; alb[p + 1] = c[1] + d; alb[p + 2] = c[2] + d;
          }
        }
      },

      // Draws a layer at a parallax depth. opts: x, y (world offset), reveal (0..1 dithered dissolve),
      // clipBottom (screen rows from here down are hidden), grow (0..1, revealed from the bottom row up),
      // tint (multiplies albedo), seed (dissolve pattern).
      layer(L, depth, opts) {
        opts = opts || {};
        const reveal = opts.reveal === undefined ? 1 : opts.reveal;
        if (reveal <= 0) return;
        const ox = Math.round((opts.x || 0) - f.camX * depth), oy = Math.round((opts.y || 0) - f.camY * depth);
        const clip = opts.clipBottom === undefined ? H : opts.clipBottom;
        const grownFrom = opts.grow === undefined ? 0 : Math.round(L.h * (1 - clamp(opts.grow, 0, 1)));
        const tint = opts.tint && rgb(opts.tint);
        const x0 = Math.max(0, ox), x1 = Math.min(W, ox + L.w), y0 = Math.max(0, oy), y1 = Math.min(H, oy + L.h, clip);
        for (let y = y0; y < y1; y++)
          for (let x = x0; x < x1; x++) {
            const lp = (y - oy) * L.w + (x - ox);
            if (!L.mask[lp] || y - oy < grownFrom) continue;
            if (reveal < 1 && reveal <= (opts.seed ? h2(x - ox, (y - oy) * 7 + opts.seed) : bayer(x - ox, y - oy))) continue;
            const p = y * W + x, i = p * 3, li = lp * 3;
            if (tint) { alb[i] = L.alb[li] * tint[0]; alb[i + 1] = L.alb[li + 1] * tint[1]; alb[i + 2] = L.alb[li + 2] * tint[2]; }
            else { alb[i] = L.alb[li]; alb[i + 1] = L.alb[li + 1]; alb[i + 2] = L.alb[li + 2]; }
            emis[i] = L.emis[li]; emis[i + 1] = L.emis[li + 1]; emis[i + 2] = L.emis[li + 2];
            mask[p] = 1;
            stage.reflect[p] = -1;
          }
      },

      // A painter in world coordinates at a parallax depth. opts.sky paints unlit sky colour;
      // opts.reveal dissolves it in with a dither pattern; opts.figure names what is being drawn, so
      // tools/lint.js can find its pixels (painter.as(name) gives the same painter with a name).
      at(depth, opts) {
        opts = opts || {};
        const sky = !!opts.sky, reveal = opts.reveal === undefined ? 1 : opts.reveal;
        const as = (name) => f.at(depth, Object.assign({}, opts, { figure: name }));
        if (reveal <= 0) return shapes({ put() {}, glow() {}, shadow() {}, as });
        // screen pixel -> the albedo or light written there, to tell later whether something covered it
        const fig = opts.figure ? (f.figures[opts.figure] = f.figures[opts.figure] || new Map()) : null;
        // the columns this one reaches on screen, each time it is drawn, for the camera to follow (camera.js)
        const seen = fig ? { name: opts.figure, x0: W, x1: -1, y0: H, y1: -1, n: 0 } : null;
        const note = (x, y) => { if (!seen.n++) f.seen.push(seen); if (x < seen.x0) seen.x0 = x; if (x > seen.x1) seen.x1 = x; if (y < seen.y0) seen.y0 = y; if (y > seen.y1) seen.y1 = y; };
        const P = {
          as,
          // The shadow of something standing at (x, y), `half` wide and `tall` high, falling away from the sun.
          shadow(x, y, half, tall) {
            if (!f.sunAt || opts.shadow === false || reveal < 0.6) return;
            const [sunX, sunY, k] = f.sunAt, cx = f.sx(x, depth), cy = f.sy(y, depth);
            const long = k > 0.2 ? Math.min(34, tall * (0.12 + 0.55 * clamp(sunY / 180, 0, 1) ** 2)) : 0, slant = clamp((cx - sunX) / 110, -2.4, 2.4);
            const dim = (px, py, a) => {
              px = Math.round(px); py = Math.round(py);
              const p = py * W + px;
              if (px < 0 || py < 0 || px >= W || py >= H || !mask[p] || stage.shaded[p]) return;
              stage.shaded[p] = 1;
              alb[p * 3] *= 1 - a; alb[p * 3 + 1] *= 1 - a * 0.92; alb[p * 3 + 2] *= 1 - a * 0.75;
            };
            for (let j = 0; j <= long; j++) for (let w = half * Math.sqrt(1 - (j / (long + 1)) ** 2), dx = -w; dx <= w; dx++) dim(cx + dx + slant * j, cy + 1 + j * 0.5, 0.34 * k);
            for (let dy = -1; dy <= 1; dy++) for (let dx = -half; dx <= half; dx++) if ((dx / half) ** 2 + dy * dy * 0.5 <= 1) dim(cx + dx, cy + dy, 0.3);
          },
          put(x, y, c) {
            const wx = Math.round(x), wy = Math.round(y);
            x = f.sx(x, depth); y = f.sy(y, depth);
            if (x < 0 || y < 0 || x >= W || y >= H) return;
            if (reveal < 1 && reveal <= bayer(x, y)) return;
            if (typeof c === 'function') c = c(wx, wy); // the place it was asked to paint, wherever the camera is
            if (c === undefined || c === null) return;
            c = rgb(c);
            const p = y * W + x, i = p * 3;
            alb[i] = c[0]; alb[i + 1] = c[1]; alb[i + 2] = c[2];
            emis[i] = emis[i + 1] = emis[i + 2] = 0;
            if (!sky) { mask[p] = 1; stage.reflect[p] = -1; }
            if (fig) { fig.set(p, alb[i] + alb[i + 1] * 7 + alb[i + 2] * 49); note(x, y); }
          },
          glow(x, y, c, k) {
            x = f.sx(x, depth); y = f.sy(y, depth);
            if (x < 0 || y < 0 || x >= W || y >= H) return;
            if (reveal < 1 && reveal <= bayer(x, y)) return;
            c = rgb(c); k = k === undefined ? 1 : k;
            const i = (y * W + x) * 3;
            emis[i] = c[0] * k; emis[i + 1] = c[1] * k; emis[i + 2] = c[2] * k;
            if (!sky) { alb[i] = alb[i + 1] = alb[i + 2] = 0; mask[y * W + x] = 1; }
            if (fig) { fig.set(y * W + x, -(emis[i] + emis[i + 1] * 7 + emis[i + 2] * 49)); note(x, y); }
          },
        };
        return shapes(P);
      },
      // Blends into the unlit sky colour at a screen pixel, behind anything already solid there.
      blendSky(x, y, c, a) {
        x = Math.round(x); y = Math.round(y);
        if (x < 0 || y < 0 || x >= W || y >= H || mask[y * W + x]) return;
        c = rgb(c);
        const i = (y * W + x) * 3;
        alb[i] += (c[0] - alb[i]) * a; alb[i + 1] += (c[1] - alb[i + 1]) * a; alb[i + 2] += (c[2] - alb[i + 2]) * a;
      },
      light(x, y, r, s, depth, sq) { f.lights.push({ x: f.sx(x, depth), y: f.sy(y, depth), r, s, sq }); },
      // Marks screen pixels (as world rects at a depth) as water reflecting around world row `axis`.
      water(x0, y0, x1, y1, axis, depth) {
        f.hasWater = true;
        const ay = f.sy(axis, depth);
        const sx0 = Math.max(0, f.sx(x0, depth)), sx1 = Math.min(W, f.sx(x1, depth));
        const sy0 = Math.max(0, f.sy(y0, depth)), sy1 = Math.min(H, f.sy(y1, depth));
        for (let y = sy0; y < sy1; y++) for (let x = sx0; x < sx1; x++) if (mask[y * W + x]) stage.reflect[y * W + x] = ay;
      },

      // ---- after lighting: operate on the final colour
      blend(x, y, c, a) {
        x = Math.round(x); y = Math.round(y);
        if (x < 0 || y < 0 || x >= W || y >= H) return;
        c = rgb(c);
        const i = (y * W + x) * 3;
        out[i] += (c[0] - out[i]) * a; out[i + 1] += (c[1] - out[i + 1]) * a; out[i + 2] += (c[2] - out[i + 2]) * a;
      },
      add(x, y, r, g, b) {
        x = Math.round(x); y = Math.round(y);
        if (x < 0 || y < 0 || x >= W || y >= H) return;
        const i = (y * W + x) * 3;
        out[i] += r; out[i + 1] += g; out[i + 2] += b;
      },
      warmAt(x, y) { x = Math.round(x); y = Math.round(y); return x < 0 || y < 0 || x >= W || y >= H ? 0 : stage.warm[y * W + x]; },
      isSky(x, y) { x = Math.round(x); y = Math.round(y); return x >= 0 && y >= 0 && x < W && y < H && !mask[y * W + x]; },
      puff(cx, cy, r, alpha, color) {
        const c = rgb(color);
        for (let y = Math.floor(cy - r); y <= cy + r; y++)
          for (let x = Math.floor(cx - r); x <= cx + r; x++) {
            const d = Math.hypot(x - cx, y - cy) / r;
            if (d > 1) continue;
            const dens = alpha * (1 - d * d), b = bayer(x, y);
            if (dens < b * 0.8) continue;
            f.blend(x, y, c, dens > 0.5 + b * 0.5 ? 0.42 : 0.22);
          }
      },
    };
    return f;
  }

  function reflectWater(stage, t) {
    const { out, snap, reflect } = stage;
    snap.set(out);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const p = y * W + x, ax = reflect[p];
        if (ax < 0) continue;
        const depth = y - ax;
        const ripple = Math.round(Math.sin(y * 1.3 + t * 2.2) * Math.min(1.2, depth * 0.05) + Math.sin(x * 0.25 - t * 1.4) * 0.4);
        const sy = 2 * ax - y, sx = x + ripple;
        if (sy < 0 || sx < 0 || sx >= W) continue;
        const s = (sy * W + sx) * 3, i = p * 3, k = Math.max(0.25, 0.6 - depth * 0.006);
        out[i] = out[i] * (1 - k) + snap[s] * k;
        out[i + 1] = out[i + 1] * (1 - k) + snap[s + 1] * k;
        out[i + 2] = out[i + 2] * (1 - k) + snap[s + 2] * k * 1.04;
      }
  }

  // Stateless particles: everything spawned every `interval` seconds and still alive at t.
  function particles(t, interval, life, fn) {
    const last = Math.floor(t / interval), first = Math.ceil((t - life) / interval);
    for (let i = first; i <= last; i++) {
      const age = t - i * interval;
      if (age >= 0 && age < life) fn(i, age, age / life);
    }
  }

  Object.assign(D, { W, H, N, TAU, mod, clamp, lerp, smooth, hash, h2, h3, bayer, vnoise, noise1, rgb, mixc, shapes, Layer, State, Stage, scene, scenes, particles });
})((globalThis.Diorama = globalThis.Diorama || {}));
