// Finds mountain ranges and trees that were painted too tall for their layer, so that they end in a straight line.
const RUN = 8; // pixels in a row that must be cut, and showing, before it reads as a flat top

// Notes on each range and tree painted from now on (as L.flat) the columns that reach past the top row of its layer.
function watchPainters(D) {
  const { paintRange, paintPlant } = D;
  D.paintRange = function (L, o) {
    paintRange(L, o);
    L.flat = { what: 'a mountain range', cut: new Set() };
    for (let x = 0; x < L.w; x++) if (Math.round(o.ridge(x)) <= 0) L.flat.cut.add(x);
  };
  D.paintPlant = function (k, kind, ...rest) {
    const cut = new Set();
    const layer = (w, h) => {
      const L = k.layer(w, h), put = L.put;
      L.put = function (x, y, c) {
        if (Math.round(y) < 0 && (typeof c !== 'function' || c(Math.round(x), Math.round(y)))) cut.add(Math.round(x));
        put.call(L, x, y, c);
      };
      return L;
    };
    const L = paintPlant({ ...k, layer }, kind, ...rest);
    delete L.put;
    L.flat = { what: `a tree (${kind})`, cut };
    return L;
  };
}

// Wraps a scene's frame function and returns a list that always holds the noted layers of the last frame: { L, ox, oy }.
function watchFrames(def) {
  const { frame } = def, drawn = [];
  def.frame = function (f, s, A) {
    const { layer } = f;
    drawn.length = 0;
    f.layer = function (L, depth, opts) {
      layer(L, depth, opts);
      if (L.flat && L.flat.cut.size) drawn.push({ L, ox: Math.round(((opts && opts.x) || 0) - f.camX * depth), oy: Math.round(((opts && opts.y) || 0) - f.camY * depth) });
    };
    return frame.call(this, f, s, A);
  };
  return drawn;
}

// What of `drawn` shows a flat top in the frame the stage holds: [{ what, L, run }].
function flatTops(D, stage, drawn) {
  const found = [];
  for (const { L, ox, oy } of drawn) {
    if (oy <= 0 || oy >= D.H) continue; // it runs out of the top of the frame, which is no fault
    let run = 0, longest = 0;
    for (let x = 0; x < L.w; x++) {
      const sx = x + ox, p = (oy * D.W + sx) * 3;
      const shows = L.flat.cut.has(x) && L.mask[x] && sx >= 0 && sx < D.W && [0, 1, 2].every((i) => stage.alb[p + i] === L.alb[x * 3 + i]);
      run = shows ? run + 1 : 0;
      longest = Math.max(longest, run);
    }
    if (longest >= RUN) found.push({ what: L.flat.what, L, run: longest });
  }
  return found;
}

module.exports = { watchPainters, watchFrames, flatTops };
