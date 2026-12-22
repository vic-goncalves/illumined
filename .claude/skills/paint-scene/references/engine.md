# Diorama engine reference

Source: `js/diorama/engine.js`, `characters.js`, `nature.js`, `materials.js`, `land.js`. The frame is 480x270 pixels, shown at whole-number
scale (4x at 1080p). Coordinates are world pixels; `depth` is the parallax factor (0 = fixed to the sky,
1 = the stage, above 1 = foreground that moves faster than the camera).

## Contents
- Scene definition
- Reading state `s`
- Setup API `k`
- Frame API `f` (before lighting)
- Post API `f` (after lighting)
- Shared pieces: palette, people, animals, birds, trees, helpers
- Materials: sky, stars, walking, crowds, water
- The land kit: sun, clouds, ground, mountains, plants, dwellings, fire, light
- Traps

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
| `f.place(name)` | which of the scene's places this verse is in; when it changes, the last frame crossfades into the new one. Paint each place with its own horizon instead of panning between them |
| `f.camera(x, y)` | camera position at depth 1; with `y`, layers also move up and down by `y * depth` (a climb) |
| `f.sky(colours, horizonY)` | vertical gradient of 5 colours down to the horizon (unlit) |
| `f.layer(L, depth, opts)` | draw a layer. opts: `x`, `y` (world offset), `reveal` (0..1 dithered dissolve), `seed` (organic dissolve), `grow` (0..1, revealed bottom-up: trees growing), `clipBottom` (screen row; hides below, e.g. land rising from water), `tint` |
| `f.at(depth, { sky, reveal, shadow })` | a painter in world coordinates (same shapes as layers); depth 0 is screen coordinates. `shadow: false` for visions and light thrown on a wall. A colour function gets world coordinates. `sky: true` paints unlit colour behind everything solid (sun, moon) |
| `P.as(name)` | the same painter, recording what it draws as the figure `name`, for `tools/lint.js`. People, animals and birds do this themselves |
| `f.blendSky(sx, sy, colour, a)` | blend into the sky at a screen pixel, only where nothing solid is |
| `f.light(x, y, r, strength, depth)` | a warm point light for this frame (fire, lamp, glow) |
| `f.water(x0, y0, x1, y1, axisY, depth)` | painted pixels in this rect reflect the world above `axisY` (draw the water first; creatures drawn after it are not reflected over) |
| `f.ambient` | `[r, g, b]` light on everything solid (from the tracked sky) |
| `f.warmColor` | colour of the point lights (default `[1, 0.8, 0.52]`) |
| `f.haze` | how much light hangs in the air (0.08 to 0.1) |
| `f.wash` | how far firelight and glows pull what they light toward their own colour (0 to 1; scenes use 0.45 to 0.8). At 0, green grass beside a fire turns lime |
| `f.sunAt` | where the sun is; set by `D.shine` and `D.overcast`, read by the shadows |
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
- `D.paintPlant(k, kind, seed, size, cols?)`: `oak`, `acacia`, `tamarisk`, `date`, `cypress`, `broom`, `papyrus`, `thorn`; returns a layer
  with the trunk base at its bottom centre. Pass `cols` (light to dark) for another species: grey-green on an `oak` is an olive.
- `D.paintGrove(L, { trunks, girth, base, bark, leaf, canopy, gap, seed })`: a wood of trunks running up out of the
  frame into a roof of leaves. Stack two or three, palest and thinnest farthest, to stand inside a forest.
- `D.paintTree(k, kind, seed, size, leafColours?)`: an older, flatter olive, fig or palm (`ararat.js`, `call.js`).
- Helpers: `D.window(t, start, dur)` (0..1 over a time window), `D.smooth`, `D.lerp`, `D.clamp`, `D.h2(a, b)`
  (stable hash), `D.vnoise(x, y, seed)`, `D.noise1(t, seed)`, `D.mixc(a, b, k)`, `D.bayer(x, y)` (ordered dither threshold).

## Materials

The plumbing every scene needs, in `materials.js`. Each takes this story's settings and seeds, so the same
material gives a different place in each scene.

| | |
|---|---|
| `D.daylight(f, s, skies, name, horizonY, dur)` | sky gradient and ambient light for the named sky, faded over `dur` s. `skies` is the scene's own `{ name: { cols: [5 colours], amb: [r, g, b] } }`. Returns `{ cols, amb, night }` (night 0..1) |
| `D.makeStars(n, worldW, h)`, `D.drawStars(f, t, stars, visibility)` | a twinkling star field |
| `D.walk(s, mem, key, targetX, { pace, min, max })` | moves someone toward `targetX` at a walking pace; `mem` is any object kept between frames (the assets). Returns `{ x, walking, dir }` |
| `D.drawCast(f, s, mem, cast, start, { feet, walk, fade, wind, spread })` | draws a scene's people: `cast` is `{ key: { x, dir, pose, ...person options } }` for whoever is in the picture now. Missing keys dissolve out, new ones dissolve in at `start[key]`, changed x walks there (never slides). An entry may set `person` (a `D.PEOPLE` look, when several share one), `scale`, `y`, `backward`, `fade`, `z` (draw order). Returns where each one is. `feet(x)` gives the ground row at x (it is not told who); `spread` scatters people by a few rows so they don't line up. Use it instead of writing the loop |
| `D.drawCrowd(f, s, mem, key, count, i => ({ x, y, pose, dir, scale, who }) or null, { dur, fade })` | many people, each walking to their own place per verse, sorted by depth. `who` defaults to a mix of `D.FOLK` |
| `D.drawArk(f, t, x, y, dir, k, still)` | the ark of the covenant on its poles with a priest before and behind, `k` times life size; `still` stops them walking. (`D.paintArk` is Noah's.) |
| `D.drawHorse(P, x, y, k, dir, [lit, body, shade], t, run)` | a horse, `k` times life size; `run` makes it gallop. |
| `D.scaled(P, ax, ay, k)` | a painter drawing k times larger around (ax, ay): a giant, a statue |
| `D.paintArk(L, stage)`, `D.ARK` | the ark (Genesis 6-9) in a `D.ARK.w` x `D.ARK.h` layer: `'frame'`, `'planked'` or `'pitched'`; `D.ARK.door` is its door rectangle |
| `D.drawSea(f, t, topY, [crest, light, mid, deep], rough)` | open water from `topY` to the bottom of the frame, moving and reflecting. Fills the whole view width, so draw it first and the land over it |
| `D.paintClouds(L, seed, cols?)` | a bank of billowing clouds, transparent around them |

## The land kit (`land.js`)

Nothing here has a default look: the shape, palette and texture are arguments. The comments in the file have every option.

| | |
|---|---|
| `D.shine(f, x, y, { veil, r, cols, halo })` | the sun with its light, at screen (x, y), and where shadows fall. Call it every frame before the land; at night or under cloud call `D.overcast(f)` instead |
| `D.moon(f, x, y, phase, r)` | phase 0.2 a crescent, 0.5 half, 1 full |
| `D.paintCloud(L, style, seed, cols, cover)`, `D.drift(f, t, L, depth, speed, opts)` | `'cumulus'`, `'cirrus'`, `'bars'`, `'scales'`; drift draws the layer moving and wrapped round |
| `D.ridge(seed, base, height, length, rough)` | a skyline: x => row |
| `D.paintRange(L, { ridge, cols, light, grain, foot, strata, snow, seed })` | mountains and cliffs with lit and shaded faces. `ridge` can be any function: build the silhouette this place has |
| `D.paintLand(L, { top, line, cols, marks, swell, over, seed })` | ground running toward the viewer. `line` a row or x => row; `marks` of grass, stone, ripple, crack, clod; `over(x, worldRow)` returns a colour (a road, a field), null for the ground itself, or false for nothing (a shoreline or a cliff edge) |
| `D.trail(x, worldRow, mid, half, [light, dark], seed)` | a worn path, inside `over` |
| `D.paintTent`, `D.paintHouse`, `D.paintTown` | dwellings; change their size, colours and doors for the place |
| `D.place(f, L, x, y, opts)` | draws a layer standing on (x, y), with its shadow |
| `D.fire(P, t, x, y, w, h, k)`, `D.pillar(P, t, x, y0, y1, w, { fire, dark })` | flames; the pillar of cloud and fire |
| `D.haze(f, t, y0, y1, colour, a, speed)`, `D.shaft(f, t, x, y, k, { spread, lean, color })` | bands of mist or dust, a shaft of light. Only in `post`, in screen coordinates |

## Traps

- In `post`, painters (`f.at`) draw nothing you can see. Use `f.blend`, `f.add`, `f.puff`, `D.haze`, `D.shaft`.
- The sky is only visible where no layer has drawn. To see it through a window, leave those pixels of the wall unpainted.
- `D.fire` has a flat base: stand it behind what it burns on (draw it first), or in a bowl.
- `P.as(name)` keeps a record of every pixel, so don't name big things (a wall of water); name people and props.
- Noise in a per-frame loop over a large area is slow. Paint it into a layer, or a table looked up as it scrolls (`red-sea.js`).

Timed moments: never use `s.since(ref)` for something that should already be complete when the reader
arrives by a skip (it counts from arrival). Use a track whose target becomes 1 once the moment is due:
`s.track(key, s.reached(ref) && !(s.is(ref) && s.vt < delay) ? 1 : 0, dur)`.

## Solid things: `solid.js` and `objects.js`

`D.sculpt(k, { w, h, at, scale, parts, yaw, pitch, light, split })` models a thing in three dimensions and returns a
layer. Call it in `setup` only: a large one takes 0.2 to 0.4 seconds, so keep a scene's total under about 1.5s, and
get variations with `D.heel` (turned), `D.flip` (mirrored) and `D.stamp` (onto another layer) instead of modelling again.

- Axes, in art pixels: x right, y up, z toward the reader. `at` is where [0, 0, 0] falls in the layer.
- `yaw` turns it (positive shows more of its left end), `pitch` looks down on it. `split: z` returns `{ back, front }`: draw
  `back`, then the people, then `front`.
- A part is `{ form, ramp, mark, thin }`. `ramp` is `D.ramp(light, middle, dark)`. `mark(x, y, z, nx, ny, nz)` returns a number
  to darken (+) or lighten (-) by, for seams, folds and grain, or another ramp. `thin` parts cast no shadow.
- Forms, in `D.solid`: `ball(centre, radii)`, `limb(from, to, r1, r2)`, `box(centre, halves, rounding)`,
  `turned(foot, [[height, radius], ...])` for anything made on a wheel or lathe, `tube(points, radii)`,
  `blend(spread, ...forms)` for flesh and clay, `cut(form, ...away)`, `mirror(form)` for the far side, and
  `form(distance, centre, radius)` for anything else (a hull). A distance must never be more than the true one: multiply by
  0.6 if holes appear.
- Things ready made, in `objects.js`: `sculptShip({ cutaway })`, `sculptWhale({ gape })`, `sculptBull({ ramp })`, `sculptZiggurat`,
  `sculptThrone({ robe })`, `sculptBooth`, and the form `D.jarForm(x, y, z, size)`. All take `view` to change size and angle.
