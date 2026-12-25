// The square picture on a phone: which part of a scene to show, following whoever the verse is about.
// Scenes are painted once, 480 wide; this only chooses the window. Nothing is guessed from the pixels: the engine
// notes where everyone it draws ended up (stage.seen), and the scene's own line for the verse says who matters.
// The same verse at the same moment always gives the same view. Works in the browser and under Node.
(function (D) {
  'use strict';
  const { W, H, clamp, TAU } = D;

  // Looks (D.PEOPLE) whose name isn't the one a scene's words use.
  const CALLED = {
    abram: ['abraham', 'abram'], sarai: ['sarah', 'sarai'], isaacman: ['isaac'], nazjoseph: ['joseph'], baptist: ['john', 'baptist'], newking: ['pharaoh', 'king'],
    lotwife: ['wife'], cainwife: ['wife'], marymother: ['mary'], jesuschild: ['jesus', 'child'], jdisc: ['disciple'], visitor: ['visitor', 'stranger', 'men'], tempter: ['devil', 'satan', 'tempter'],
    egyptian: ['egyptian', 'soldier'], egyptwoman: ['egyptian', 'woman'], crowd: ['crowd', 'people', 'multitude'], vision: ['vision', 'light'],
  };
  const HERD = new Set(['sheep', 'goat', 'ox', 'cow', 'donkey', 'bird', 'camel', 'fire', 'lamp', 'fires', 'lamps']);
  const plain = (name) => name.toLowerCase().replace(/\d+$/, '');
  const called = (name) => CALLED[plain(name)] || [plain(name)];
  const TOUR = 5; // seconds with one group before looking across to the other

  // For each verse, how much each name matters there: most when the verse's own line names it, sooner first; less for
  // each verse since it was last named, so "he kneels" stays with the one who was speaking.
  function mentions(def, refs) {
    let last = new Map();
    return refs.map((ref) => {
      const words = (def.verses[ref] || '').toLowerCase().replace(/[’']s\b/g, '').split(/[^a-z]+/).filter(Boolean), now = new Map();
      for (const [w, v] of last) now.set(w, v * 0.72);
      words.forEach((w, i) => { const v = 4 - (1.5 * i) / words.length; for (const form of [w, w.replace(/s$/, '')]) if (!(now.get(form) > 2.4)) now.set(form, v); });
      last = now;
      return now;
    });
  }

  class Camera {
    // view: how many of the scene's 480 columns show at once.
    constructor(stage) { this.stage = stage; this.x = W / 2; this.v = 0; this.held = W / 2; this.y = 0; this.vy = 0; this.heldY = 0; this.def = null; this.cut = null; }

    // Who is in the picture now: { x, half, w }, w being how much they matter.
    subjects() {
      const { stage } = this, said = this.said[stage.state.index] || new Map(), out = [];
      for (const s of stage.seen) {
        if (s.n < 12) continue;
        const wide = s.x1 - s.x0, name = plain(s.name);
        let named = 0;
        for (const word of called(name)) named = Math.max(named, said.get(word) || 0);
        const minor = name === 'crowd' || name === 'children' || HERD.has(name), kind = minor ? 0.25 : 1;
        out.push({ x: (s.x0 + s.x1) / 2, y0: s.y0, y1: s.y1, half: wide / 2, named, minor, w: Math.sqrt(Math.min(s.n, 2200)) * kind * (wide > 230 ? 0.3 : 1) * (1 + named) ** 1.5 });
      }
      // a flock or a crowd, however many are in it, never outweighs the person it stands around
      const main = Math.max(0, ...out.filter((s) => !s.minor).map((s) => s.w)), rest = out.reduce((n, s) => n + (s.minor ? s.w : 0), 0);
      if (main && rest > main * 0.4) for (const s of out) if (s.minor) s.w *= (main * 0.4) / rest;
      return out;
    }

    // The window that holds the most of what matters, leaning to keep it in the middle and to stay where it is.
    best(subjects, view) {
      const half = view / 2, total = subjects.reduce((n, s) => n + s.w, 0);
      let at = this.held, most = -Infinity;
      for (let c = half; c <= W - half + 0.01; c += 3) {
        let sum = 0.07 * total * Math.exp(-(((c - this.held) / 30) ** 2));
        for (const s of subjects) {
          const d = Math.abs(s.x - c), room = half - 3 - Math.min(s.half, half * 0.6);
          sum += s.w * (clamp(1 - (d - room) / 24, 0, 1) - 0.5 * Math.min(1, d / half) ** 2);
        }
        if (sum > most) { most = sum; at = c; }
      }
      return at;
    }

    aim(view) {
      const { state, def } = this.stage, half = view / 2, turn = Math.floor(Math.max(0, state.vt) / TOUR);
      const set = def.focus && def.focus[state.cur]; // a scene may say where to look: a column, or several to visit in turn
      if (set !== undefined) return clamp([].concat(set)[turn % [].concat(set).length], half, W - half);
      const all = this.subjects();
      if (!all.length) return W / 2 + (W / 2 - half) * 0.9 * Math.sin((TAU * state.now) / 32); // no one there: look slowly around
      const first = this.best(all, view);
      if (turn % 2 === 0) return first;
      // someone who matters as much stands out of view: visit them, then come back
      const top = Math.max(...all.map((s) => s.w)), outside = all.filter((s) => Math.abs(s.x - first) > half - Math.min(s.half, 20));
      return outside.some((s) => s.w > top * 0.55) ? this.best(outside, view) : first;
    }

    // The top edge, when a screen longer than the scene leaves no room for all of its height: mostly sky is given up,
    // as the ground is where people stand, but never the head or feet of whoever matters most.
    aimY(rows) {
      const { state, def } = this.stage, spare = H - rows;
      const all = (def.focus && def.focus[state.cur]) !== undefined ? [] : this.subjects(), top = Math.max(0, ...all.map((s) => s.w));
      const main = all.filter((s) => s.w > top * 0.55 && s.y1 - s.y0 < rows);
      if (!main.length) return spare / 2;
      const head = Math.min(...main.map((s) => s.y0)) - 10, feet = Math.max(...main.map((s) => s.y1)) + 8;
      return clamp(clamp(spare * 0.7, feet - rows, Math.max(feet - rows, head)), 0, spare);
    }

    // Call after each stage.render(). Returns the left edge of the window, in the scene's own pixels (not rounded);
    // the top edge is then in this.y, for a window only so many rows high.
    // settled: be there at once (the scene is standing still).
    follow(view, settled, rows = H) {
      const { stage } = this, s = stage.state, t = s.now;
      if (stage.def !== this.def) { this.def = stage.def; this.said = mentions(stage.def, s.refs); }
      const half = view / 2, cut = stage.fadeStart !== this.cut || view !== this.view || rows !== this.rows;
      const dt = clamp(t - (this.t ?? t), 0, 0.1);
      if (cut) { this.cutAt = t; this.held = -1e3; }
      this.t = t; this.cut = stage.fadeStart; this.view = view; this.rows = rows;
      const to = clamp(this.aim(view), half, W - half);
      if (Math.abs(to - this.held) > 7) this.held = to; // small shifts of weight don't move the camera
      const toY = rows < H ? this.aimY(rows) : 0;
      if (cut || Math.abs(toY - this.heldY) > 5) this.heldY = toY;
      if (cut || settled) {
        // the old picture is still fading out: slide it along, so that it stays where it was on the screen
        if (cut) stage.shiftFade(Math.round(this.held - this.x), Math.round(this.heldY - this.y));
        this.x = this.held; this.v = 0; this.y = this.heldY; this.vy = 0;
      } else {
        // a critically damped spring: starts and stops softly, quicker while a new picture is still appearing
        const w = 2 / (t - this.cutAt < 1 ? 0.35 : 0.85), k = Math.exp(-w * dt);
        const glide = (at, v, goal) => { const off = at - goal, step = (v + w * off) * dt; return [goal + (off + step) * k, (v - w * step) * k]; };
        [this.x, this.v] = glide(this.x, this.v, this.held);
        [this.y, this.vy] = glide(this.y, this.vy, this.heldY);
      }
      return clamp(this.x, half, W - half) - half;
    }
  }

  D.Camera = Camera;
})((globalThis.Diorama = globalThis.Diorama || {}));
