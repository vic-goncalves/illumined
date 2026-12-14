---
name: paint-scene
description: Paints a new animated pixel-art diorama for a story in the Illumined Bible site (this repo), choreographed verse by verse like js/diorama/scenes/creation.js and garden.js, then registers it, previews every verse, and updates SCENES.md. Use this whenever the user asks to paint, add, write, animate or "do" a chapter, story, passage or scene (e.g. "paint Genesis 3", "do the Flood next", "add a scene for Cain and Abel", "make the next unpainted story"), or to redo or improve an existing scene's art or choreography.
---

# Paint a story scene

A scene is one continuous pixel-art world for one story in `data/outline.js`. As the reader moves through
the passage, the world unfolds verse by verse: every verse has its own moment, and nothing pops in or out.
The site shows the current verse inside the scene and a one-line description of the moment beneath it.

Read `references/engine.md` first: it documents the API, including the shared materials. Then read
`js/diorama/scenes/fall.js`, the most compact reference that uses them. Open `creation.js` or `garden.js`
only for a technique you need from them (water and reflections, things growing), not end to end.

Spend the effort on what makes this story's scene its own; the plumbing (sky, stars, ground, hills,
walking) is already written and shared.

## The art brief

This is the bar every scene is held to (from the project's owner):

> Make it feel like stepping into a beautifully crafted, living diorama: intimate, warm, and full of quiet
> wonder. Build the palette around honey-gold sunlight, terracotta, weathered wood, soft greens, and gentle
> blue shadows. Let warmth come from human gestures and carefully placed light.
>
> Choreograph the animation around the verses. As each line appears, let the relevant action unfold
> naturally: a character turns toward a voice, a hand reaches out, the wind stirs the water, or the camera
> slowly reveals something previously unseen. Preserve continuity so the reader experiences one unfolding moment.
>
> Bring the scene to life with setting-appropriate details: moving cloth, rustling olive branches, drifting
> dust in sunlight, rippling reflections, flickering lamps, and subtle character expressions. Use restrained
> parallax and slow camera movement. Let stillness carry the moments that need it.
>
> Keep the imagery faithful to the passage and its historical setting. Let the passage determine the emotion,
> including sorrow, tension, awe, or joy; give it tenderness without softening what happens.
>
> Compose the scene so the text and the important action each have room. It should look crisp full-screen at
> 1080p: deliberate pixel clusters, consistent pixel scale, a cohesive palette, carefully composed lighting.

Two things follow from "faithful". First, add nothing the passage doesn't support: no lanterns in Creation,
no extra characters for atmosphere. Second, render hard moments honestly but without gore; violence and death
can be told through gesture, light and aftermath.

## Workflow

### 1. Find the story and read it

The story is a segment in `data/outline.js`: `[start, title, summary, sceneId?]`, running until the next
segment starts. Get its exact verse list and text:

```bash
node -e "
const { loadOutline } = require('./tools/load'); const B = loadOutline();
require('./data/bible/GEN.js');                       // the book's code
const seg = B.segmentAt('GEN', 4, 1);                  // any verse in the story
console.log(B.label(seg)); for (const r of B.refs(seg)) { const [c, v] = r.split(':'); console.log(r, B.text.GEN[c - 1][v - 1]); }"
```

If the user names a chapter that spans several segments, or a story the outline splits awkwardly, propose a
change to the outline first (a segment should be one continuous place and time, roughly 10 to 40 verses) and
confirm it before painting. "The next unpainted story" means the first unchecked item in `SCENES.md`.

Read every verse. Understand the historical setting (landscape, dwellings, clothing, animals, time of day)
well enough to paint it truthfully.

### 2. Plan before painting

Write the plan down (in your reply or a scratch file), and settle these before any code:

- **The world.** One place seen from one side, wider than the frame (`WORLD_W` 560 to 680) so the camera can
  pan. Where is the horizon (around y 170 to 200)? What is far (blue hills, depth 0.3), middle (0.6),
  the stage (1.0) and foreground (1.25)?
- **Light across time.** A small set of named skies (each: five gradient colours top to horizon, plus an
  ambient light colour) and which verse uses which. Design them for this story; don't copy another scene's
  skies. `D.PAL` is what keeps every scene one book, not identical skies.
- **What makes it its own.** Before any code, write down three things and check them against the scenes
  already painted in the same book:
  - its **light and colour**: the time of day, weather and dominant colours across the story;
  - its **framing**: where the horizon sits, how wide the world is, what is near and far, how the camera moves;
  - its **signature**: one element written only for this story, which is where the custom code goes (the
    serpent and the turning flaming sword in `fall.js`, the river's four heads in `garden.js`).

  A place that returns (Eden, Jerusalem) comes back from a new angle or at a new time, not as the same picture.
- **The verse map.** One line per verse in plain present tense, describing what the reader sees happen.
  These become the `verses` object, the caption under the scene, and the checklist in `SCENES.md`, so they
  should read well on their own. Give every verse a visible change, but let some be small (a turn of the
  head, a breath of wind, the light warming). Stillness is a valid moment.
- **The camera path.** A target x per verse (or group of verses), eased with `s.track('cam', x, 7)`. Move it
  only to reveal something; a story of 25 verses usually needs 4 to 7 positions.
- **Where the text goes.** `textArea: 'top'`: keep roughly the top third of the frame calm sky so the verse
  set there is readable. Put the important action in the middle and lower thirds.
- **People and animals.** Who appears, in which verses, where they stand and how they move between places.

### 3. Paint

Create `js/diorama/scenes/<id>.js` (the id is short, lowercase, hyphenated, e.g. `cain-abel`). Follow the
shape of `garden.js`:

- `setup(k)`: paint static layers once (ground, hills, trees as separate layers so they can grow, a
  foreground band). Return them as assets.
- `frame(f, s, A)`: every frame, compose: sky, sun, moon and stars, layers at their depths, water, then
  animals and people sorted by their y (so nearer ones overlap farther ones), then lights.
- `post(f, s, A)`: light effects after lighting: mist, dust, sparkles, rain, shafts of light.

What makes the reference scenes work:

- **Continuity comes from the reading state, not from timers.** Use `s.p('4:8', seconds)` for things that
  arrive at a verse (it eases in, and eases back out if the reader scrolls up), `s.track(key, value, seconds)`
  for anything that changes between verses (sky, camera, a person's position), and `s.vt` (seconds into the
  current verse) for small staged actions within one verse. Never make something appear or vanish in a single
  frame.
- **Choose by `s.cur` and `s.reached(ref)`**, the way `adamFor()` in `garden.js` chooses a person's place and
  pose for each verse; `s.track` then walks them there, and the walk animation plays by itself.
- **Lighting does the mood.** Set `f.ambient` from the tracked sky; add warm point lights (`f.light`) for
  fire, lamps, divine light and glows; set `f.haze` for how much light hangs in the air. Emissive things
  (fire, glowing fruit, stars) use `glow()`.
- **Use the materials for the plumbing**: `D.daylight` (sky and ambient light), `D.makeStars` and
  `D.drawStars`, `D.drawSun`, `D.paintTerrain` (grass, dry or damp ground; its `color` hook adds a
  story's own ground, as `fall.js` does for the garden's bare east edge), `D.paintHills`, and `D.walk` (moves
  someone between places with a walking pace). Give them this story's seeds, phases and colours.
- **Name the figures that matter.** People and animals are named automatically. For any other figure the
  story depends on (a serpent, an angel, the ark), draw it with `P.as('serpent')` so `tools/lint.js` can
  check it is visible. A crowd (an army, passers-by) is drawn with `figure: 'crowd'` in its `D.person`
  options: the lint still checks it can be seen, but lets it run off the frame's edges. A vision drawn faint on purpose uses
  `figure: 'vision'`, which the lint lets be faint.
- **Texture at the right scale.** Ground needs fine noise and vertical grass strokes; large-scale noise
  reads as camouflage blotches. `D.paintTerrain` already does this.
- **People are about 26 pixels tall** (`D.person`). Keep them small enough to belong to the world, give them
  blinks, head turns (`look`), poses and hair in the wind. Unclothed figures (Eden) stay simple shapes with
  no anatomical detail.

Shared pieces live in `js/diorama/characters.js` (palette, people, animals) and `nature.js` (trees). Use
them. Add a person or animal there when it will appear in more than one scene (a recurring character such as
Abraham, or a common animal such as a camel); anything that appears in only this story stays in the scene
file. New people get daylight colours in `PEOPLE`; new animals are hand-placed sprites in `SPRITES`, every
row of a frame the same width.

### 4. Register it

- Add `<script src="js/diorama/scenes/<id>.js"></script>` to `index.html`, after the other scene scripts.
- Put the scene id as the fourth element of the story's segment in `data/outline.js`.

### 5. Lint, then look once

Images are the most expensive thing to check, so let the lint find problems first:

```bash
node tools/lint.js <id>          # exits 1 with a list of warnings; seconds once other scenes are cached
```

| Warning | What it means | Usual fix |
|---|---|---|
| looks the same as the verse before | fewer than 60 art pixels change from the previous verse (motion that happens anyway, such as wind, blinks and twinkling, doesn't count) | give the verse its own beat: a step, a gesture, a change of light, something arriving |
| blends into what is around it | a figure's colours are found right beside it (the median is under 15), so it is camouflaged | move it against a contrasting background, change its colours, or light it |
| cut off at the edge | a person or named figure touches the edge of the frame | move it in, or move the camera |
| look alike | this scene's average frame is close to another scene in the same book | change the light, colours or framing (see "What makes it its own") |

Fix every warning, or decide it is right. A verse meant to hold still (a pause, a silence) goes in the scene's
`quiet: ['4:9']` list, and the reply to the user says which verses and why. Rerun the lint until it is clean.

Then look, once:

```bash
node tools/preview.js /tmp/scene <id>                     # one 1920x1080 PNG per verse, 4s into each
.claude/skills/paint-scene/scripts/contact-sheet.sh /tmp/scene <id>   # 3x4 sheets of those PNGs
```

Read the contact sheets. The lint can't judge taste, so check each verse against its description and the
brief: Is the moment readable at a glance, and faithful? Is the top of the frame calm for the text? Do people
stand on the ground, in front of what they should be in front of? Is anything blotchy, muddy or blown out?
Open a full-size frame only where a sheet leaves real doubt, and crop it to the part in question
(`sips -c HEIGHT WIDTH --cropOffset Y X in.png --out crop.png`) instead of reading the whole 1920x1080 frame.

Previews render continuously from the previous verse, so timed moments play as they would while reading.
A moment that should have happened by 4 seconds but hasn't is a real bug.

### 6. Check speed

The page draws at 60fps, so a frame should take under about 8ms. Measure the steady state:

```bash
node -e "
const { loadScenes, loadOutline } = require('./tools/load'); const B = loadOutline(), D = loadScenes();
const def = D.scenes.find((d) => d.id === '<id>'), seg = B.books.flatMap((b) => B.segments(b.code)).find((s) => s.scene === def.id);
const refs = B.refs(seg), st = new D.Stage(), px = new Uint8ClampedArray(D.W * D.H * 4);
for (const [i] of refs.entries()) { st.show(def, refs, i, i * 50); for (let t = 0; t < 2; t += 1 / 60) st.render(i * 50 + t, px);
  const a = performance.now(); for (let t = 2; t < 3; t += 1 / 60) st.render(i * 50 + t, px); console.log(refs[i], ((performance.now() - a) / 60).toFixed(1) + 'ms'); }"
```

Full-screen per-pixel loops in `post` (light shafts, darkening) are the usual cost; run them only while their
effect is visible (check the tracked value first, as `creation.js` does).

### 7. Finish

```bash
node tools/lint.js <id>       # clean, or every warning decided
node tools/checklist.js       # updates SCENES.md with the new story and its verse descriptions
node test/check.js            # every verse described, every verse renders, sprites are well formed
```

If Playwright is available, also run the browser checks (see the README). Then open the site at the story
(`open "index.html#GEN.4"`) and scroll through it once as a reader would.

Tell the user which story you painted and what makes its scene its own (light, framing, signature), show
two or three representative frames, list anything you chose to leave out or simplify, any `quiet` verses,
and any new shared characters, animals or materials you added. A new material belongs in `materials.js`
only once a second scene needs it.
