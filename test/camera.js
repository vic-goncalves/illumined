// The camera of the phone's square picture: the same every time, inside the scene, and on whoever the verse is about.
const assert = require('assert');
const { loadScenes, loadOutline } = require('../tools/load');
const B = loadOutline(), D = loadScenes(), px = new Uint8ClampedArray(D.W * D.H * 4);

function play(id, plays) {
  const seg = B.books.flatMap((b) => B.segments(b.code)).find((s) => s.scene === id), refs = B.refs(seg), stage = new D.Stage(), cam = new D.Camera(stage), def = D.scenes.find((d) => d.id === id);
  let t = 1;
  return plays.map((ref) => {
    stage.show(def, refs, refs.indexOf(ref), t += 0.01);
    let x;
    for (let i = 0; i < 40; i++) { stage.render(t += 0.1, px); x = cam.follow(D.H); assert(x >= 0 && x + D.H <= D.W, `${id} ${ref}: the square leaves the scene at ${x}`); }
    return { x, seen: stage.seen };
  });
}
const middle = ({ seen }, name) => { const s = seen.filter((q) => q.name === name && q.n > 40); assert(s.length, `no ${name}`); return (s[0].x0 + s[0].x1) / 2; };
const holds = (at, name) => { const m = middle(at, name); assert(m > at.x + 10 && m < at.x + D.H - 10, `${name} at ${m} is outside ${at.x}-${at.x + D.H}`); };

const verses = ['4:1', '4:9', '4:13', '4:16'], once = play('cain-abel', verses);
once.slice(1).forEach((at) => holds(at, 'cain'));
holds(once[0], 'eve');
assert.deepStrictEqual(play('cain-abel', verses).map((a) => a.x), once.map((a) => a.x), 'the same reading gives the same picture');
for (const at of play('great-calm', ['8:5', '8:26'])) holds(at, 'jesus');
play('creation', ['1:1', '1:9', '1:20']); // no one there yet: it looks around, inside the scene
console.log('camera checks passed');
