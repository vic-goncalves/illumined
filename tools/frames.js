// Plays each painted scene verse by verse, the way a reader arrives at it, and hands every
// settled frame to a callback. Shared by the preview, fingerprint and lint tools.
const { loadScenes, loadOutline } = require('./load');

// only: a scene id, a list of scene ids, or null for every scene.
function eachVerseFrame(only, secs, onFrame) {
  const B = loadOutline();
  const D = loadScenes();
  const rgba = new Uint8ClampedArray(D.W * D.H * 4);
  const ids = only == null ? null : new Set([].concat(only));
  const segs = B.books.flatMap((b) => B.segments(b.code)).filter((s) => s.scene && (!ids || ids.has(s.scene)));
  if (typeof only === 'string' && !segs.length) throw new Error(`no story in data/outline.js uses scene "${only}"`);
  for (const seg of segs) {
    const def = D.scenes.find((d) => d.id === seg.scene), refs = B.refs(seg);
    const stage = new D.Stage();
    refs.forEach((ref, i) => {
      // arrive from the previous verse so transitions play as they would while reading
      stage.show(def, refs, Math.max(0, i - 1), i * 100);
      stage.render(i * 100, rgba);
      stage.show(def, refs, i, i * 100 + 0.01);
      // render continuously, as a browser would, so timed moments within the verse play out
      for (let dt = 0.1; dt <= secs; dt += 0.1) stage.render(i * 100 + dt, rgba);
      onFrame({ D, B, seg, def, ref, index: i, rgba, stage, t: i * 100 + Math.floor(secs * 10) / 10 });
    });
  }
}

module.exports = { eachVerseFrame };
