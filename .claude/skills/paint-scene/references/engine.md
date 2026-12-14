# Diorama engine reference

Source: `js/diorama/engine.js`, `characters.js`, `nature.js`, `materials.js`. The frame is 480x270 pixels, shown at whole-number
scale (4x at 1080p). Coordinates are world pixels; `depth` is the parallax factor (0 = fixed to the sky,
1 = the stage, above 1 = foreground that moves faster than the camera).

## Contents
- Scene definition
- Reading state `s`
- Setup API `k`
- Frame API `f` (before lighting)
- Post API `f` (after lighting)
- Shared pieces: palette, people, animals, birds, trees, helpers
- Materials: sky, stars, sun, ground, hills, walking

## Scene definition

```js
D.scene({
  id: 'cain-abel',
  textArea: 'top',
  verses: { '4:1': 'One plain sentence per verse…', … },  // every verse of the story, in order (test enforces it)
  quiet: ['4:9'],                                          // optional: verses meant to hold still (tools/lint.js)
  setup(k) { … return assets; },                          // once, when the story is first shown
  frame(f, s, A) { … },                                    // every frame
  post(f, s, A) { … },                                     // every frame, after lighting
});
```

## Reading state `s`

| | |
|---|---|
| `s.cur` | current verse, e.g. `'4:8'` |
| `s.vt` | seconds since the current verse began |
| `s.now` | current time in seconds |
| `s.is(ref)`, `s.reached(ref)` | current verse equals / is at or past `ref` |
| `s.since(ref)` | seconds since `ref` was reached (-1 before it) |
| `s.p(ref, dur)` | 0..1, eases to 1 over `dur` s once `ref` is reached, back to 0 if the reader goes above it |
| `s.track(key, target, dur)` | eases a number or array toward `target`; restarts whenever the target changes |

Tracks start at their first target (the world is simply there when the reader arrives) and animate on change.
Skipping even one verse settles every track instantly, with a crossfade, so it never replays the verses
in between. Read tracks every frame: a target change is noticed when the track is read. Someone moving is
drawn walking, whatever pose they are headed for: `D.walk` reports `walking`, and a scene that draws a
lying, kneeling or sitting pose while it is true makes them slide.

## Setup API `k`

`k.layer(w, h)` returns a `Layer` to paint into: `put(x, y, colour)`, `glow(x, y, colour, k)` (emissive),
and shapes `rect`, `ellipse`, `poly`, `line(x0, y0, x1, y1, colour, thickness)`, `sprite(rows, x, y, legend, flip)`.
A colour is a hex number (`0xd88a60`), an `[r, g, b]` array (0..1), or a function `(x, y) => colour` for
patterned fills. Unpainted pixels stay transparent.

## Frame API `f` (before lighting)

| | |
|---|---|
| `f.camera(x)` | camera position at depth 1 |
| `f.sky(colours, horizonY)` | vertical gradient of 5 colours down to the horizon (unlit) |
| `f.layer(L, depth, opts)` | draw a layer. opts: `x`, `y` (world offset), `reveal` (0..1 dithered dissolve), `seed` (organic dissolve), `grow` (0..1, revealed bottom-up: trees growing), `clipBottom` (screen row; hides below, e.g. land rising from water), `tint` |
| `f.at(depth, { sky, reveal })` | a painter in world coordinates (same shapes as layers). `sky: true` paints unlit colour behind everything solid (sun, moon) |
| `P.as(name)` | the same painter, recording what it draws as the figure `name`, for `tools/lint.js`. People, animals and birds do this themselves |
| `f.blendSky(sx, sy, colour, a)` | blend into the sky at a screen pixel, only where nothing solid is |
| `f.light(x, y, r, strength, depth)` | a warm point light for this frame (fire, lamp, glow) |
| `f.water(x0, y0, x1, y1, axisY, depth)` | painted pixels in this rect reflect the world above `axisY` (draw the water first; creatures drawn after it are not reflected over) |
| `f.ambient` | `[r, g, b]` light on everything solid (from the tracked sky) |
| `f.warmColor` | colour of the point lights (default `[1, 0.8, 0.52]`) |
| `f.haze` | how much light hangs in the air (0.08 to 0.1) |
| `f.sx(x, depth)` | world x to screen x |

## Post API `f` (after lighting)

`f.blend(x, y, colour, a)`, `f.add(x, y, r, g, b)` (additive light: sparks, motes),
`f.puff(x, y, r, alpha, colour)` (dithered mist or smoke), `f.warmAt(x, y)`, `f.isSky(x, y)`. Screen coordinates.
`D.particles(t, interval, life, (i, age, k) => …)` gives stateless particles (rain, mist, embers, motes).

## Shared pieces

- `D.PAL`: `honey`, `terra`, `wood`, `green`, `blue`, `stone`, `sand` (each an array, light to dark), `cream`, `ink`.
  Use these colours; scenes should look like one book.
- `D.person(painter, x, feetY, opts)`: `who` (`'adam'`, `'eve'`; add more in `PEOPLE`), `dir` (1 faces right),
  `pose` (`stand`, `walk`, `reach`, `raise`, `kneel`, `sit`, `lie`, `work`), `look` (`ahead`, `up`, `down`),
  `frame` (walk/work cycle, e.g. `t * 4`), `blink`, `wind` (-1..1, long hair), `smile`, `hold` (fruit), `hand` ([dx, dy] target),
  `wear` (`'fig'` leaf apron, `'skins'` coat; add more there), `wearReveal` (0..1, the garment dissolving in).
- `D.creature(painter, kind, x, feetY, { dir, frame, pose })`: `sheep`, `ox`, `deer`, `lion`, `rabbit`, `lizard`;
  poses `graze`, `rest` where the sprite has them.
- `D.bird(painter, x, y, { frame, perched, dir, color })`.
- `D.paintTree(k, kind, seed, size, leafColours?)`: `olive`, `fig`, `palm`; returns a layer with the trunk base at its bottom centre.
  `D.SACRED_LEAVES.life` and `.knowledge` are the leaf colours of Eden's two trees.
- Helpers: `D.window(t, start, dur)` (0..1 over a time window), `D.smooth`, `D.lerp`, `D.clamp`, `D.h2(a, b)`
  (stable hash), `D.vnoise(x, y, seed)`, `D.noise1(t, seed)`, `D.mixc(a, b, k)`, `D.bayer(x, y)` (ordered dither threshold).

## Materials

The plumbing every scene needs, in `materials.js`. Each takes this story's settings and seeds, so the same
material gives a different place in each scene.

| | |
|---|---|
| `D.daylight(f, s, skies, name, horizonY, dur)` | sky gradient and ambient light for the named sky, faded over `dur` s. `skies` is the scene's own `{ name: { cols: [5 colours], amb: [r, g, b] } }`. Returns `{ cols, amb, night }` (night 0..1) |
| `D.makeStars(n, worldW, h)`, `D.drawStars(f, t, stars, visibility)` | a twinkling star field |
| `D.drawSun(f, x, y)` | a plain sun disc |
| `D.paintTerrain(L, kind, topY, horizonY, { seed, color })` | ground in layer L (whose top row is world row `topY`): `'grass'`, `'dry'` (cracked) or `'damp'`. `color(x, worldY, depthBelowHorizon, noise)` may return a colour to override it (a path, a shore, bare ground) |
| `D.paintHills(L, far, { phase, ripple, height, color })` | a band of hills: `far` for hazy blue distance; `color(x, y)` colours near hills |
| `D.walk(s, mem, key, targetX, { pace, min, max })` | moves someone toward `targetX` at a walking pace; `mem` is any object kept between frames (the assets). Returns `{ x, walking, dir }` |
| `D.drawCast(f, s, mem, cast, start, { feet, walk, fade, wind })` | draws a scene's people: `cast` is `{ key: { x, dir, pose, ...person options } }` for whoever is in the picture now. Missing keys dissolve out, new ones dissolve in at `start[key]`, changed x walks there (never slides). An entry may set `person` (a `D.PEOPLE` look, when several share one), `scale`, `y`, `backward`, `fade`, `z` (draw order). Returns where each one is. Use it instead of writing the loop |
| `D.scaled(P, ax, ay, k)` | a painter drawing k times larger around (ax, ay): a giant, a statue |
| `D.paintArk(L, stage)`, `D.ARK` | the ark (Genesis 6-9) in a `D.ARK.w` x `D.ARK.h` layer: `'frame'`, `'planked'` or `'pitched'`; `D.ARK.door` is its door rectangle |
| `D.drawSea(f, t, topY, [crest, light, mid, deep], rough)` | open water from `topY` to the bottom of the frame, moving and reflecting |
| `D.paintClouds(L, seed, cols?)` | a bank of billowing clouds, transparent around them |

Genesis 1-11 are painted with these; a scene from `js/diorama/scenes/` that resembles what you need is the
quickest reference, e.g. `babel.js` for a city of builders, `terah.js` for a journey, `ararat.js` for water
falling away from land.

Timed moments: never use `s.since(ref)` for something that should already be complete when the reader
arrives by a skip (it counts from arrival). Use a track whose target becomes 1 once the moment is due:
`s.track(key, s.reached(ref) && !(s.is(ref) && s.vt < delay) ? 1 : 0, dur)`.
