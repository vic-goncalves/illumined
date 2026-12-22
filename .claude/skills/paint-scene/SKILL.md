---
name: paint-scene
description: Paints a new animated pixel-art diorama for a story in the Pixel Bible site (this repo), choreographed verse by verse, then registers it, previews every verse, and updates SCENES.md. Use this whenever the user asks to paint, add, write, animate or "do" a chapter, story, passage or scene (e.g. "paint Genesis 3", "do the Flood next", "add a scene for Cain and Abel", "make the next unpainted story"), or to redo or improve an existing scene's art or choreography.
---

# Paint a story scene

A scene is one continuous pixel-art world for one story in `data/outline.js`. As the reader moves through
the passage, the world unfolds verse by verse: every verse has its own moment, and nothing pops in or out.
The site shows the current verse inside the scene and a one-line description of the moment beneath it.

## Genesis is the standard

The owner's measure of every scene is Genesis, and **Genesis 1-10 above all**. **Before planning anything, open
`references/genesis.png`** (eight frames from those chapters, at full size) and then `references/not-this.png` (six that were turned
down). Reading about the style is no substitute: scenes painted from words alone have drifted every time.

What the Genesis frames share, and the rejected ones lack:

1. **The land has the frame, and people are small in it.** Wide views draw people at `scale` 1 (about 29 pixels), nearer ones at
   2 (about 58). `scale` 3 is a close-up, for the few verses that turn on a face or a hand. Never 4. Look for the moment's
   feeling in the size of the tree, the plain or the sky over them, not by enlarging them.
2. **Rich colour and real light.** Lush greens, honey fields, blue-white peaks, skies that go from violet through coral to gold.
   Each frame leans hard toward its hour, and the brightest place is where the story is. Beige on beige is a failure.
3. **At least three depths, each its own stuff.** Far range, pale and blue with air, or snow on it; middle ground with its own
   colour and slope; near ground with grass, stones or flowers that grow larger toward the reader.
4. **One great thing with a bold outline, and quiet round it.** An oak, a wood, an ark, a snow mountain, one long hillside. You
   could name the picture from its silhouette. The top third stays calm.
5. **A place to look from.** Through leaves, out of a cave mouth, along a hillside climbing out of the frame, over water with
   its reflection, down on rivers from the air. Across a story the place and the hour change, and no two look alike.
6. **The ground is worked hardest.** `D.paintLand` with thick `marks`, a rise or a hollow in its line, patches of two or three
   soils, a path or a stream, shade under every tree and wall.
7. **Everything grows and lives in its place.** Trees from `D.paintPlant`, round clouds, flocks, tents, a fire, at different depths
   and overlapping. People stand in clusters with gaps between, never in a row across the front.

What was turned down, in `not-this.png`: top, a ship and a whale thrown together from ovals and triangles; middle, big figures in
a row before flat shapes; bottom, objects worked up until they looked rendered in 3D and pasted in.

Read `references/engine.md` next: the API, the materials and the land kit.

Paint one story, show it to the user beside Genesis, and wait for their word before painting another or putting it on the site.
When asked for many, go through one book in order.

There is no template scene, on purpose. Scenes that started from one all came out as it: a flat horizon at the
same height, speckled ground, a row of tiny people, a black tent, two bands of blue hills. Read the `// Its own:`
paragraph at the top of the scenes before and after yours (`grep -A4 "Its own:" js/diorama/scenes/*.js`) to learn
what is already taken. Don't read whole scenes to learn how; read the one function that does what you need:

| To paint | Read |
|---|---|
| several places in one story, crossfaded | `placeOf` and `frame` in `garden.js`, `cain-abel.js`, `generations.js` |
| a heaving sea of swells | `drawDeep` in `creation.js` |
| under water, in section | `day5` and `underwater` in `creation.js` |
| land rising out of water, greening in patches | `day3` in `creation.js` (and the `greens` layers in its `setup`) |
| standing inside a wood | `drawWood` in `garden.js`, `D.paintGrove` |
| a country seen from the air, rivers on it | `paintCountry` and `above` in `garden.js` |
| looking out through leaves or a doorway | `thicket` in `fall.js`, `paintRoom` and `drawDoor` in `generations.js` |
| a cave mouth framing the view | `cave` in the `setup` of `cain-abel.js` |
| standing grain people wade into | `paintBarley` and `grain` in `cain-abel.js` |
| a figure made of the ground, or recoloured | `ofClay` in `garden.js` |
| a beast or vision bigger than life | `drawWhale` in `creation.js`, `drawCherub` in `fall.js`, `D.scaled` |
| walls of standing water | `waterFace` in `red-sea.js` |
| a stage with a near crowd | `nearCrowd` in `commandments.js` |
| a room | `paintHall` in `gerar.js` |
| a climbing camera | `CAMX`, `CAMY` in `moriah.js` |
| someone climbing away into weather | `drawMoses` and `heap` in `sinai.js` |
| a close-up at a table | `paintRoom` in `references/examples/emmaus.js` |
| a story told three times over | `drawHill`, `drawDoor`, `drawValley` in `generations.js` |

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

## Objects must belong

**The house style**, for anything that isn't land, sky, plants or people:

- seen from the side, with at most a narrow shaded end; no tilted, overhead or three-quarter view
- fine single pixels, never blocks of 2 x 2, even beside people drawn at `scale` 3
- four or five colours of one material from light to dark (weathered wood, honey stone: rich, not grey), chosen with a tone built from the form (where light falls), a little
  `vnoise` grain, and the seams of the material (planks, bricks, feathers), then a light `bayer` dither: see `paintHull` in
  `references/examples/crossing.js`, which is the pattern to copy
- a real outline, drawn through points and smooth, not a stack of `ellipse`, `rect` and `poly`

How to get there:

1. **Look for it first.** `js/diorama/objects.js` has a ship, whale, winged bull, throne, booth, jar, temple tower and city wall;
   `materials.js` the ark; `land.js` tents, houses and towns; and scenes hold more (the boat in `references/examples/crossing.js`, the tower in
   `babel.js`, the painted hall in `bondage.js`). Use one, or start from the nearest.
2. **Know how the real one is built.** List its parts and what joins what: a hull is planks running up into stem and stern,
   people stand behind the rail, a jaw is hinged under the eye.
3. **Judge it alone**, three times its size: `node tools/object.js OUT.png paintShip`. Would someone who hasn't read the verse
   name it? Do the parts join?
4. **Judge it in company.** In the sheet from `tools/compare.js` (step 5), if you can tell which was painted today, it isn't done.
5. **If it can't be made to look right, build the picture round something else.**

Passing the lint says nothing about whether a drawing is good. Never report it as if it did.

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

Write the plan to a scratch file before any code, and settle everything below in it. This is the cheapest place
to get the scene right: a composition that is wrong costs a render, a look and a rewrite to find out, and the
same mistake in the plan costs a sentence. Check the plan against the neighbours' `// Its own:` paragraphs
before painting.

- **Against Genesis.** For every place in the story, write one line for each: the great thing and its outline; where we look
  from; the three depths and the colours of each; the hour and where the light falls; the size of the people. Then name
  the Genesis 1-10 frame it could hang beside. A place that can't fill in these lines isn't ready to paint.
- **The picture.** Before anything else, the one image a reader would remember this story by, in a sentence
  ("the sea standing up to the top of the frame, with people walking along its foot"). If that sentence would
  do for another story, it isn't found yet. Compose the frame around it:
  - *Where are we looking from?* Choose one and say why the story asks for it: out of a tent door, up from the
    foot of a cliff, down over a plain, across water from the far bank, inside a room that fills the frame,
    along a street, from behind a crowd, close to at a table. A side view of people on open ground is the last
    resort, and never right for two neighbouring scenes.
  - *Where is the ground line, and what shape is it?* A crest, a shore, a ravine, steps, a floor. Anywhere
    from y 60 (looking down) to y 230 (looking up), or none. Not a ruler line across the frame.
  - *What is the biggest thing in the frame?* Something should fill a third of it or more: a mountain, a tree, a
    wall, a ship, the sea, the night sky. People look small against it; the frame should not look empty.
  - *What is the land made of here?* Name the real place and its rock, soil, plants, buildings and light (chalk,
    red granite, black basalt, river silt, loess; papyrus, tamarisk, broom). Two deserts are not the same desert.
- **Light across time.** A small set of named skies (each: five gradient colours top to horizon, plus an
  ambient light colour) and which verse uses which. Design them for this story; don't copy another scene's
  skies. `D.PAL` is what keeps every scene one book, not identical skies.
- **What makes it its own.** Set these beside the two scenes before and the two after. At least three of the
  four must differ from every one of them:
  - its **viewpoint** and ground line (from "The picture");
  - its **dominant colour** across the story, and its weather;
  - its **biggest thing**;
  - its **signature**: something written only for this story, which is where the custom code goes.

  Write the answer as an `// Its own: ...` paragraph at the end of the scene file's header comment, two to four
  lines, so the next painter can see what is taken. A place that returns (Eden, Egypt, Jerusalem) comes back from
  a new angle or at a new time: Pharaoh's hall is painted gold by day in `bondage.js`, black stone by night in
  `warning.js`.
- **Change inside the story.** A chapter with several places gets several framings. Places far apart, or a
  change of viewpoint (from outside to inside a thicket, from the ground to the air), are each painted with their
  own horizon, and `f.place(name)` crossfades between them: `creation.js` gives each of the six days its own
  picture this way, and `generations.js` returns to the same three places nine times. Places side by side can
  share one world and a moving camera. If the story stays in one place, change the light, the weather or the distance
  at its turning point. Twenty verses in front of one unchanged background is the commonest way a scene goes dull.
- **The verse map.** One line per verse in plain present tense, describing what the reader sees happen.
  These become the `verses` object, the caption under the scene, and the checklist in `SCENES.md`, so they
  should read well on their own. Give every verse a visible change, but let some be small (a turn of the
  head, a breath of wind, the light warming). Stillness is a valid moment.
- **The camera path.** A target per verse (or group of verses), eased with `s.track('cam', x, 4)`; `f.camera(x, y)`
  also climbs. Move it only to reveal something; a story of 25 verses usually needs 4 to 7 positions. Crossing
  between far-apart places or into a room, go faster (1.5s), so the reader doesn't watch walls slide by.
- **Where the text goes.** `textArea: 'top'`: the verse is set over the top third, so keep that part calm: low
  contrast and no action. Calm doesn't mean empty sky: a cliff face, a ceiling, a tree's crown, cloud or dark work.
- **People and animals.** Who appears, in which verses, where they stand and how they move between places. Put
  them at different depths (`y` from the ground line down to about 260) and in groups that mean something: a
  ring, a file, a crowd with a gap round one person. Never spaced along one line.
- **Visions and things spoken of.** They need a place to be: light on a rock face, figures standing up behind a
  hill, smoke, a lit gap between two stones. Never people on a ledge floating in the sky. Draw them twice life
  size (`D.scaled`) so they can be read, and differently from the last scene that had them.

### 3. Paint

Create `js/diorama/scenes/<id>.js` (the id is short, lowercase, hyphenated, e.g. `cain-abel`):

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
- **Choose by `s.cur` and `s.reached(ref)`**, the way `castFor()` in `mamre.js` chooses each person's place and
  pose for each verse; `s.track` then walks them there, and the walk animation plays by itself.
- **Lighting does the mood.** Set `f.ambient` from the tracked sky; add warm point lights (`f.light`) for
  fire, lamps, divine light and glows; set `f.haze` for how much light hangs in the air. Emissive things
  (fire, glowing fruit, stars) use `glow()`.
- **Use the kit for the plumbing, not for the look**: `D.daylight`, `D.shine` (the sun, which also sets where
  shadows fall), `D.paintLand` (ground), `D.paintRange` (mountains), `D.paintPlant`, `D.paintTent`,
  `D.paintHouse`, `D.paintGrove` (a wood you stand inside), `D.place`, `D.drawCast`. They have no default look: the skyline, palette and texture are
  arguments, and copying those from another scene copies the scene. Don't use `D.paintTree`
  in new scenes; it gives the old flat, speckled look.
- **Everything stands on something.** Give things a shadow (`D.place`, and people get one by themselves), end
  land in a shore, a slope or a drop, and let no layer stop in a straight vertical edge inside the frame.
  Check both ends of every layer at every camera position.
- **Name the figures that matter.** People and animals are named automatically. For any other figure the
  story depends on (a serpent, an angel, the ark), draw it with `P.as('serpent')` so `tools/lint.js` can
  check it is visible. A crowd (an army, passers-by) is drawn with `figure: 'crowd'` in its `D.person`
  options: the lint still checks it can be seen, but lets it run off the frame's edges. A vision drawn faint on purpose uses
  `figure: 'vision'`, which the lint lets be faint.
- **Write code that can be redrawn.** One statement a line, lines under about 160 characters. A scene packed into
  700-character lines can't be corrected when a drawing is wrong.
- **Texture at the right scale.** Marks on the ground grow toward the viewer (`D.paintLand`'s `marks`), which is
  what makes it lie flat. Blotches of noise read as camouflage, a constant dither as halftone, warped lines as
  scales: shade by form first (lit side, shaded side) and add texture last, sparingly.
- **Known traps.** Each of these has cost a render round to find:
  - The `raise` pose at `scale` 2 or 3 reads as antlers. For praise or joy, hold a hand out (`hand: [8, -20]`);
    keep `raise` for a blow or a boast.
  - Anything drawn in front of people (grain, leaves, reeds) stops below their waist, or the person is just a head.
    Draw the far rows before the cast and only the nearest after.
  - `glow` below about 1 is darker than the leaves behind it: lit fruit and stars need full strength.
  - A layer narrower than the frame plus the camera's travel shows its end as a hard edge or a strip of sky.
    Paint layers 40 to 80 pixels wider than they need to be and draw them at a negative `x`.
  - At night a figure needs a light of its own (`f.light` near it), or the lint finds it blends in.
  - Raised arms, grain, bodies and walls all look fine in code and wrong on screen: look before you polish.
  - Two scenes with the same framing (a low hill under a big sky) are twins whatever the colours: the lint will
    say so, and the fix is a new viewpoint.
- **People are small** (see "Genesis is the standard"): `scale` 1 or 2, and 3 only for a close-up. Give them blinks, head
  turns (`look`), poses and hair in the wind. Unclothed figures (Eden) stay simple shapes with no anatomical detail.

Shared pieces live in `js/diorama/characters.js` (palette, people, animals) and `nature.js` (trees). Use
them. Add a person or animal there when it will appear in more than one scene (a recurring character such as
Abraham, or a common animal such as a camel); anything that appears in only this story stays in the scene
file. New people get daylight colours in `PEOPLE`; new animals are hand-placed sprites in `SPRITES`, every
row of a frame the same width.

### 4. Register it

- Add `<script src="js/diorama/scenes/<id>.js"></script>` to `index.html`, after the other scene scripts.
- Put the scene id as the fourth element of the story's segment in `data/outline.js`.

### 5. Review: the lint first, then look once or twice

Images are the most expensive thing to check, so let the lint find problems first, and look at a sheet only once
it is clean:

```bash
node tools/review.js /tmp/review <id> --neighbours
```

It runs `tools/lint.js`, times every frame, and writes `<id>-sheet-N.png` (24 verses on a sheet, native size, every
second or third verse when there are more; `--every N` to choose) and `<id>-neighbours.png` (six verses each of
this scene and the two on either side of it, half size). For the lint alone, `node tools/lint.js <id>`.

| Warning | What it means | Usual fix |
|---|---|---|
| looks the same as the verse before | fewer than 60 art pixels change from the previous verse (motion that happens anyway, such as wind, blinks and twinkling, doesn't count) | give the verse its own beat: a step, a gesture, a change of light, something arriving |
| blends into what is around it | a figure's colours are found right beside it (the median is under 15), so it is camouflaged | move it against a contrasting background, change its colours, or light it |
| cut off at the edge | a person or named figure touches the edge of the frame | move it in, or move the camera |
| looks like (another scene) | more than 30% of its verses could pass for verses of that scene: the land in them has the same layout and colours | change the framing first, then light and colour (see "What makes it its own"). Nudging a hue to get under the limit leaves the same picture |

Then `node tools/motion.js <id>`, because a sheet of stills hides a scene that has stopped. It lists verses where nothing moves
and people who jump. Every place needs something that never stops (grass in the wind, smoke, water, birds, people turning to
each other), and every verse an action that takes a few seconds to happen: someone arrives, comes down the steps, lifts a
hand. Someone who comes back in another place gets a new key in the cast, or they start from where they last stood.

Then the check that matters most:

```bash
node tools/compare.js /tmp/compare.png <id>        # your scene on the left, Genesis on the right, at full size
```

Look at it, and write down for each row which side is better and why, against the seven points above. "Ours, because it is
bigger or bolder" is the mistake these scenes keep making. Where Genesis wins, repaint and compare again, up to three
rounds; if it still loses, tell the user which places and why instead of calling it done. It also names
the verses where people are too large. Show this sheet to the user with the finished scene.

Fix every warning, or decide it is right. A verse meant to hold still (a pause, a silence) goes in the scene's
`quiet: ['4:9']` list, and the reply to the user says which verses and why.

Then read the sheets, aiming for two looks in all: one after painting, one after fixing everything that look
found. Write down every fault from a look before changing anything, and fix them together. The lint can't judge
taste, so check each verse against its description and the brief: Is the moment readable at a glance, and
faithful? Is the top of the frame calm for the text? Do people stand on the ground, in front of what they should
be in front of? Is anything blotchy, muddy or blown out? Does any layer end in a hard edge, does the sun shine at
night, is fire cut off flat at its base?

In the neighbours sheet, could you tell which story each row belongs to, with the people covered up? If not, go
back to "The picture": the framing is wrong, and more detail won't fix it.

Sheets hide bad drawing. For every place in the story, also look at one frame at full size, and at each big object in
it. Otherwise open a full-size frame only where a sheet leaves real doubt (`node tools/preview.js /tmp/scene <id>`), and crop it
to the part in question (`sips -c HEIGHT WIDTH --cropOffset Y X in.png --out crop.png`) instead of reading the whole
1920x1080 frame.

Frames render continuously from the previous verse, so timed moments play as they would while reading. A moment
that should have happened by 4 seconds but hasn't is a real bug.

### 6. Speed

The page draws at 60fps, so a frame should take under about 8ms; `tools/review.js` lists any verse over it.
Full-screen per-pixel loops in `post` (light shafts, darkening) are the usual cost; run them only while their
effect is visible (check the tracked value first, as `creation.js` does with its rays).

### 7. Finish

```bash
node tools/lint.js <id>       # clean, or every warning decided
node tools/checklist.js       # updates SCENES.md with the new story and its verse descriptions
node tools/thumbs.js <id>     # the still shown on the home page
node test/check.js <id>       # every verse described, this scene's verses render, sprites are well formed
```

**Check only this scene.** The lint, `check.js <id>`, `motion.js <id>` and `compare.js` cover it, and nothing else can have broken if
only its own file, its line in the outline and its script tag changed. Don't run the whole `check.js` or the browser tests for a scene.
If you changed how an existing shared painter draws, also run `check.js` on one or two scenes that use it (adding a new one needs nothing).
The browser tests in `test/` are for changes to the page itself: run the one for the part you touched.
Then open the site at the story
(`open "index.html#GEN.4"`) and scroll through it once as a reader would.

Tell the user which story you painted and what makes its scene its own (light, framing, signature), show
two or three representative frames, list anything you chose to leave out or simplify, any `quiet` verses,
and any new shared characters, animals or materials you added. A new material belongs in `materials.js`
only once a second scene needs it.

End the reply by telling the user the chapter is done and that this is the moment to clear the context: type
`/clear` (or start a new session), then `/paint-scene` with the next story. Everything the next scene needs is in
this skill, so a fresh start costs less than carrying this conversation into it.
