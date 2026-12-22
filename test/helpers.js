// The shared one-line helpers (grass, crowds, flocks, the altar's fire, held things) and the flat-top check, by the
// pixels they draw.   node test/helpers.js
const assert = require('assert');
const { loadScenes } = require('../tools/load');
const { watchPainters, watchFrames, flatTops } = require('../tools/flat-tops');

const D = loadScenes(), { W, H } = D, rgba = new Uint8ClampedArray(W * H * 4);
const SKY = [0, 0, 0, 0, 0].map(() => 0x203040);
// Plays `frame` as a scene of one verse and calls look(stage, t) after each of the frames at `times`.
function play(frame, times, look, setup) {
  const stage = new D.Stage(), def = { id: 'test', setup, frame: (f, s, A) => { f.sky(SKY); frame(f, s, A); } }, drawn = watchFrames(def);
  stage.show(def, ['1:1'], 0, 0);
  for (const t of times) { stage.render(t, rgba); look(stage, t, drawn); }
}
const every = (step, end) => Array.from({ length: Math.round(end / step) + 1 }, (_, i) => i * step);
const pixels = (stage, name) => [...(stage.figures[name] || new Map()).keys()].map((p) => [p % W, Math.floor(p / W)]);

// grass stays rooted in its box, off the path, and sways
{
  const seen = new Set();
  play((f, s) => D.windGrass(f.at(1).as('grass'), s.now, [100, 200, 150, 220], [0xffffff, 0x00ff00], { on: (x) => x < 140 || x > 160 }), every(0.5, 4), (stage) => {
    const at = pixels(stage, 'grass');
    assert(at.length > 200);
    for (const [x, y] of at) assert(x >= 97 && x <= 203 && y > 140 && y <= 220 && !(x > 143 && x < 157), `grass at ${x},${y}`);
    seen.add(at.map(String).sort().join());
  });
  assert(seen.size > 5, 'the grass does not move');
}

// a crowd member moves now and then, a little at a time, and not together with the next
{
  const hands = [0, 1, 2, 3].map((i) => every(0.05, 60).map((t) => D.idle(t, i, 1)));
  for (const list of hands) {
    assert(new Set(list.map((o) => o.look)).size > 1 && list.some((o) => o.hand) && list.some((o) => o.dir === -1));
    assert(list.filter((o) => o.hand).length < list.length / 2, 'hands are up most of the time');
    list.slice(1).forEach((o, n) => {
      const [a, b] = [list[n], o].map((p) => p.hand || [1, -10]);
      assert(Math.hypot(a[0] - b[0], a[1] - b[1]) <= 3, 'a hand jumps');
    });
  }
  assert.notDeepStrictEqual(hands[0], hands[1]);
}

// a flock keeps to its field, never jumps, and most of it is grazing
{
  const { creature, drawBeast } = D, box = [80, 400, 170, 230];
  const run = (kind, scale) => (k) => play((f, s, A) => D.drawFlock(f, s.now, A.kind, 9, box, { scale }), every(0.05, 30), () => {}, () => ({ kind: k || kind }));
  const check = (calls, name) => {
    const frames = calls.length / 9;
    let grazing = 0;
    for (let n = 0; n < frames; n++) for (const c of calls.slice(n * 9, n * 9 + 9)) {
      assert(c.x >= box[0] && c.x <= box[1] && c.y >= box[2] && c.y <= box[3], `${name} leaves its field`);
      if (c.o.pose === 'graze') grazing++;
      // the same animal in the next frame: the only one on its row, or the nearest
      const next = calls.slice(n * 9 + 9, n * 9 + 18).filter((d) => d.y === c.y).map((d) => Math.abs(d.x - c.x));
      if (next.length) assert(Math.min(...next) <= 2, `${name} jumps ${Math.min(...next)}`);
    }
    assert(grazing > calls.length * 0.5 && grazing < calls.length, `${name}: ${grazing} of ${calls.length} grazing`);
    assert(new Set(calls.map((c) => c.x)).size > 20, `${name} stands still`);
  };
  for (const scale of [1, 2]) {
    const calls = [];
    D.creature = (P, kind, x, y, o) => { calls.push({ x, y, o }); creature(P, kind, x, y, o); };
    run('sheep', scale)();
    check(calls, `sheep at ${scale}`);
  }
  D.creature = creature;
  const calls = [];
  D.drawBeast = (f, B, x, y, o) => { calls.push({ x, y, o }); drawBeast(f, B, x, y, o); };
  play((f, s, A) => D.drawFlock(f, s.now, A.B, 9, box), every(0.05, 30), () => {}, (k) => ({ B: D.beasts(k, 'sheep', [0xffffff, 0xe0e0e0, 0xc0c0c0, 0x909090, 0x606060], 1) }));
  check(calls, 'beasts');
  D.drawBeast = drawBeast;
}

// the fire stands in the altar at every size: its foot is hidden, and no flame shows beside or below the rim
for (const w of [14, 38, 50, 84]) for (const k of [0.2, 1]) {
  let smoke;
  play((f, s, A) => { smoke = D.drawAltar(f, s.now, A.altar, 240, 214, k); }, every(0.3, 3), (stage) => {
    const L = stage.assets.altar, rim = 214 - L.h + 1 + Math.round(w * 0.12);
    const flames = pixels(stage, 'fire').filter(([x, y]) => stage.emis[(y * W + x) * 3] > 0);
    assert(flames.length, `altar ${w}: no fire shows`);
    for (const [x, y] of flames) assert(y < rim + 1 && Math.abs(x - 240) <= w / 2, `altar ${w}: flame at ${x},${y}, rim ${rim}`);
    // the lowest flame in the middle meets the altar, with no sky between
    const foot = Math.max(...flames.filter(([x]) => x === 240).map(([, y]) => y));
    assert(stage.mask[(foot + 1) * W + 240], `altar ${w}: the fire floats`);
    assert(smoke[0] === 240 && smoke[1] < rim);
  }, (kit) => ({ altar: D.paintAltar(kit, w) }));
}
play((f, s, A) => D.drawAltar(f, s.now, A.altar, 240, 214, 0), [1], (stage) => assert(!pixels(stage, 'fire').length), (k) => ({ altar: D.paintAltar(k, 50) }));

// what is held is at the hand: standing, walking there and turned round, at each size, in a cast and in a crowd
{
  const skinHi = D.PEOPLE.eleazar.skin[0];
  for (const scale of [1, 2, 3]) for (const [from, to] of [[100, 300], [300, 100]]) for (const hand of [undefined, [8, -20]]) {
    const held = [];
    const holder = { person: 'eleazar', y: 220, scale, hand, held: (P, x, y, dir) => held.push([x, y, dir]) };
    const mem = {};
    let person;
    const drawPerson = D.person;
    D.person = (P, x, y, o) => { person = { x, y, o }; drawPerson(P, x, y, o); };
    const dir = Math.sign(to - from), want = hand || [7, -13];
    let walked = 0;
    play((f, s) => D.drawCast(f, s, mem, { a: { ...holder, x: s.now < 0.5 ? from : to, dir } }, { a: from }), every(0.1, 8), (stage) => {
      const [x, y, d] = held.pop();
      if (person.o.pose === 'walk') walked++;
      assert.deepStrictEqual([x, y, d], [person.x + dir * want[0] * scale, person.y + want[1] * scale, dir]);
      const i = (y * W + x) * 3, lit = [skinHi >> 16, (skinHi >> 8) & 255, skinHi & 255];
      if (person.o.fade === undefined) assert(lit.every((c, n) => Math.abs(stage.alb[i + n] * 255 - c) < 2), `scale ${scale}: no hand where the thing is held`);
    });
    assert(walked > 5 && person.x === to);
    D.person = drawPerson;
  }
  const held = [];
  play((f, s) => D.drawCrowd(f, s, (s.mem = s.mem || {}), 'c', 2, (i) => ({ x: 100 + i * 100, y: 220, dir: i ? -1 : 1, held: (P, x, y) => held.push([x, y]) })), [2], () => assert.deepStrictEqual(held, [[107, 207], [193, 207]]));
}

// a range or tree too tall for its layer is found where it shows, and only there
{
  watchPainters(D);
  const COLS = [0xb8c4d4, 0x9cacc4, 0x8094b0, 0x6c809c], far = (ridge) => (k) => { const L = k.layer(560, 110); D.paintRange(L, { ridge, cols: COLS, seed: 11 }); return { L }; };
  const found = (setup, y) => { let out; play((f, s, A) => f.layer(A.L, 1, { x: -40, y }), [1], (stage, t, drawn) => { out = flatTops(D, stage, drawn).map((o) => o.what); }, setup); return out; };
  const tooTall = (x) => 30 - 60 * Math.exp(-(((x - 280) / 60) ** 2)), fits = (x) => tooTall(x) + 36;
  assert.deepStrictEqual(found(far(tooTall), 60), ['a mountain range']);
  assert.deepStrictEqual(found(far((x) => Math.max(0, tooTall(x))), 60), ['a mountain range']);
  assert.deepStrictEqual(found(far(fits), 60), []);
  assert.deepStrictEqual(found(far(tooTall), 0), [], 'a cliff may run out of the top of the frame');
  // a tree whose layer was made shorter than the tree
  const short = (k) => ({ L: D.paintPlant({ ...k, layer: (w, h) => k.layer(w, h - 30) }, 'oak', 3, 1) });
  assert.deepStrictEqual(found(short, 60), ['a tree (oak)']);
  for (const kind of ['oak', 'acacia', 'date', 'cypress', 'broom']) for (const size of [0.5, 1, 1.6]) for (const seed of [3, 41, 90])
    { const got = found((k) => ({ L: D.paintPlant(k, kind, seed, size) }), 60); if (got.length) console.log('note: the painter itself cuts', kind, size, seed); }
}
console.log('ok: helpers');
