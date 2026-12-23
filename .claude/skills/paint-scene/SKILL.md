---
name: paint-scene
description: Paints a new animated pixel-art diorama for a story in the Pixel Bible site (this repo), choreographed verse by verse, then registers it, previews every verse, and updates SCENES.md. Use this whenever the user asks to paint, add, write, animate or "do" a chapter, story, passage or scene (e.g. "paint Genesis 3", "do the Flood next", "add a scene for Cain and Abel", "make the next unpainted story"), or to redo or improve an existing scene's art or choreography.
---

# Paint a story scene

A scene is one continuous pixel-art world for one story in `data/outline.js`. As the reader moves through
the passage, the world unfolds verse by verse: every verse has its own moment, and nothing pops in or out.
The site shows the current verse inside the scene and a one-line description of the moment beneath it.

## Genesis is the standard

The owner's measure of every scene is Genesis, and **Genesis 1-6 above all**. **Before planning anything, open three pictures:**
`references/genesis.png` (the measure), `references/gospels.png` (ten New Testament frames that reached it, and that the owner prefers to everything
painted before them) and `references/not-this.png` (six that were turned down). Matthew 1-8 is older and weaker: take who people are from it, never how it looks. Reading about the style is no substitute: scenes painted from words alone have drifted every time.

**The recipe behind `gospels.png`.** Decide these for every place, in one sentence each, before any code:

- **One huge shape.** An arch, a well shaft, a hillside, a sun, five hanging cloths. It fills a third of the frame or more, and you could name the picture from its outline.
- **One colour family.** The whole frame leans to it: all blue-green, all plum and gold, all honey. A second colour appears once, where the story is.
- **One source of light,** and it falls on the person the verse is about. Dark places are really dark and bright ones really bright: ambient near 0.5 at night, over 1 at noon.
- **Look out of the dark into the light.** A near, dark, simple mass at the edges (wall, trunks, reeds, curtains, vine, rock) with the bright world through it. This one habit did the most.
- **Few people, small.** Two to eight, `scale` 1 to 2. Crowds are tiny and far off, or painted into a layer by the hundred (`paintHill` in `loaves.js`).
- **One picture nobody forgets** in each story, and look for the unexpected place to stand: down inside the well, under the sea looking up at the net, inside the corn.

What spoils it, every time: confetti of flowers, camouflage blotches, flat bands stacked up the frame, flat-topped purple hills, a boxy house cut open, crowds everywhere, a purple-brown murk.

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

Then read `references/cookbook.md`: every painter there is, how to call it, and the wiring of a scene. It replaces reading the shared
files. `references/engine.md` has the rest of the API (reading state, layers, post effects); look up a section when you need it.

Last, read the book's page, `references/books/<CODE>.md` (`LEV.md`): its places and their painters, who is who and what they wear, and
what its scenes have used up. Read that instead of older scenes. If the book has none, start one with the same headings, under a page.

## Spend little, look hard

Everything read or printed is carried through every later step, so the cost of a scene is mostly what was dragged along. None of
these touch what the reader sees:

- Don't print the shared files or whole scenes. Read one function with `sed`, and add what was missing to the cookbook.
- Plan fully, then write the scene once. After that change only the lines that need it; never write the file out again.
- After a look, write down every fault, fix them all, then check once. Put work that doesn't depend on each other in one step.
- Open `genesis.png` and `not-this.png` once each, and send long output to a file.
- Run the tools as written here; don't run one without arguments to see how it works, and never leave a command waiting for input.
- Never save on these: looking at every place at full size, comparing with Genesis, and repainting what loses.

**When the owner has asked for many, keep going:** go through a book in order, commit each story, put it on the site (step 8) and start the next without waiting. When they ask for one,
paint one. Books are isolated, so several painters can work at once if the owner asks for it: `references/painting-many.md`.

There is no template scene, on purpose. Scenes that started from one all came out as it: a flat horizon at the
same height, speckled ground, a row of tiny people, a black tent, two bands of blue hills. The book's page says what is
already taken. When the cookbook has no painter for what you need, read the one function here that does it, not its scene:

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

**The house style**, for anything that isn't land, sky, plants or people: seen from the side, with at most a narrow shaded end, never tilted
or from above; fine single pixels, never blocks; four or five colours of one material, rich, not grey; a real outline drawn through
points, not a stack of ovals and boxes. The cookbook has the way to tone it, and `paintHull` in `references/examples/crossing.js` is the pattern.

1. **Look for it first,** in the cookbook and in the scene that has the nearest thing (the tower in `babel.js`, the painted hall in `bondage.js`).
2. **Know how the real one is built.** List its parts and what joins what: people stand behind the rail, a jaw is hinged under the eye.
3. **Judge it alone**, three times its size: `node tools/object.js OUT.png paintShip`. Would someone who hasn't read the verse name it?
4. **Judge it in company,** beside Genesis. If you can tell which was painted today, it isn't done.
5. **If it can't be made to look right, build the picture round something else.**
6. **If the next stories will need it,** put it in `objects.js` and the cookbook. Never edit another scene's file, and never change how a
   shared painter already draws: a new look is a new option or a new painter.

Passing the lint says nothing about whether a drawing is good. Never report it as if it did.

## Workflow

### 1. Find the story and read it

The story is a segment in `data/outline.js`: `[start, title, summary, sceneId?]`, running until the next
segment starts. Get its exact verse list and text:

```bash
node tools/verses.js GEN 4 1        # the story that holds this verse, with its text
```

If the user names a chapter that spans several segments, or a story the outline splits awkwardly, propose a
change to the outline first (a segment should be one continuous place and time, roughly 10 to 40 verses) and
confirm it before painting.

**The New Testament comes first.** "The next unpainted story" means the first unchecked item in `SCENES.md` from Matthew 1 on,
through Revelation. Only when every New Testament story is checked, go back to the first unchecked item from Leviticus on.
This prints it:

```bash
awk '/^## /{nt = nt || /^## Matthew/} /^## Leviticus/{lev=1} /^- \[ \]/{if (nt) {print; found=1; exit} if (lev && !ot) ot=$0} END{if (!found) print ot}' SCENES.md
```

Read every verse. Understand the historical setting (landscape, dwellings, clothing, animals, time of day)
well enough to paint it truthfully.

### 2. Plan before painting

Write the plan to a scratch file before any code, and settle everything below in it. This is the cheapest place
to get the scene right: a composition that is wrong costs a render, a look and a rewrite to find out, and the
same mistake in the plan costs a sentence. Check the plan against the book's page
before painting.

- **Its size.** Three to five places for a story of 20 to 50 verses, each used more than once at another hour, about 20 to 35 KB of code. Once it is
  written, never trim or tidy the code to make it shorter. Several verses may share one picture if each has its own small action.
  Spend the effort on the composition, the light and one great thing, not on more places.
- **Its numbers.** For each place, the rows and columns things stand on. Draw everything from those same numbers.
- **Laws, lists and speeches.** Show what the words describe, true to the text and the time. Where the last scenes stood in the same
  place, use its shared painters and change the viewpoint, the hour and what people do.

- **Against Genesis.** For every place in the story, write one line for each: the great thing and its outline; where we look
  from; the three depths and the colours of each; the hour and where the light falls; the size of the people. Then name
  the Genesis 1-6 frame it could hang beside. A place that can't fill in these lines isn't ready to paint.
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

  The answer goes on the book's page when the scene is finished (step 7), so the next painter can see what is taken. A place that returns (Eden, Egypt, Jerusalem) comes back from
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
- **Use the kit for the plumbing, not for the look.** The skyline, palette and texture are arguments, and copying those from another
  scene copies the scene. Don't use `D.paintTree`; it gives the old flat, speckled look.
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
  - Mountains and trees cut off flat: a range's highest peak stays 6 rows below the top of its layer, and a layer is bigger than what
    is painted in it.
  - Things floating: stand a fire in its altar with `D.drawAltar`, and give what someone carries to `held`.
  - People jumping: never switch a person's `y` between verses. Leave `y` out and give `feet`, or ease it with `s.track('nameY', row, 1.6)`.
    Someone who comes back in another place, or from off the frame, needs a new key.
  - People and small things need a colour far from what is behind them.
  - `check.js` says someone is "12px from where arriving directly puts them": a turn or a raised hand on a timer was caught in the act. Use `v` (`s.vt`), not `t`, for gestures that change
    direction, switch nothing at exactly `v > 0.4`, and don't give a crowd member and a person in the cast the same `PEOPLE` key.
  - `D.PEOPLE` is one table for the whole site: a person made in a scene gets a key that starts with the scene's id.
  - A person missing from `drawCast`'s starts is never drawn; the same key in two `drawCast` calls in one frame makes them vanish.
  - `f.water` reflects whatever is already drawn, and paints over people standing below its line: call it before the near cast.
  - Trunks from `D.paintGrove` need `D.footGrass`. Lamps far off need `P.glow` dots drawn in the frame. A big sun must clear the hills in front of it.
  - Rows of stalks, joints or windows drawn at the same height line up into stripes: offset each by its own number.
  - Write `-(x ** 2)`, never `-x ** 2`; call `f.place(where)` on its own line, since it returns nothing.
  - Raised arms, grain, bodies and walls all look fine in code and wrong on screen: look before you polish.
  - Two scenes with the same framing (a low hill under a big sky) are twins whatever the colours: the lint will
    say so, and the fix is a new viewpoint.
- **People are small** (see "Genesis is the standard"): `scale` 1 or 2, and 3 only for a close-up. Give them blinks, head
  turns (`look`), poses and hair in the wind. Unclothed figures (Eden) stay simple shapes with no anatomical detail.

Add a person to `PEOPLE` in `characters.js` only when they will be in more than one scene; otherwise make them in the scene.

### 4. Register it

- Add `<script src="js/diorama/scenes/<id>.js"></script>` to `index.html`, after the other scene scripts.
- Put the scene id as the fourth element of the story's segment in `data/outline.js`.

### 5. Review

While painting, look with the quick tools (seconds each), about 16 to 20 verses at a time; list every fault, fix them in one edit, look at the rest:

```bash
node tools/peek.js <id> /tmp/<id>.png 3:1,3:2@6,3:9 2     # these verses, two across; @6 is seconds into the verse
node tools/lint.js <id> --alone; node tools/motion.js <id>; node test/check.js <id>
```

Then, once, the whole review. Its comparison with every other scene can take 20 minutes the first time; with many stories to paint, run it once at the end of a book instead.

```bash
sh tools/scene.sh <id> /tmp/<id>
```

One command, one short answer: the syntax and the still for the Scenes page first, then the lint and frame times, whether everything moves, the verses, and two pictures to look at:
`<id>-sheet-0.png` (its verses) and `compare.png` (its verses on the left, Genesis on the right, at full size). Get the warnings clean before looking.

| Warning | What it means | Usual fix |
|---|---|---|
| looks the same as the verse before | fewer than 60 art pixels change from the previous verse (motion that happens anyway, such as wind, blinks and twinkling, doesn't count) | give the verse its own beat: a step, a gesture, a change of light, something arriving |
| blends into what is around it | a figure's colours are found right beside it (the median is under 15), so it is camouflaged | move it against a contrasting background, change its colours, or light it |
| cut off at the edge | a person or named figure touches the edge of the frame | move it in, or move the camera |
| cut off flat at the top of its layer | a mountain range or tree is taller than the layer it was painted in, and the straight cut shows | lower the ridge, or make the layer taller |
| looks like (another scene) | more than 30% of its verses could pass for verses of that scene: the land in them has the same layout and colours | change the framing first, then light and colour (see "What makes it its own"). Nudging a hue to get under the limit leaves the same picture |

A sheet of stills hides a scene that has stopped, so the motion check lists verses where nothing moves and people who jump. Every place needs something that never stops (grass in the wind, smoke, water, birds, people turning to
each other), and every verse an action that takes a few seconds to happen: someone arrives, comes down the steps, lifts a
hand.

**`compare.png` is the check that matters most.** Look at it, and write down for each row which side is better and why, against the seven points above. "Ours, because it is
bigger or bolder" is the mistake these scenes keep making. Where Genesis wins, repaint and compare again, up to three
rounds; if it still loses, tell the user which places and why instead of calling it done. It also names
the verses where people are too large. Show this sheet to the user with the finished scene.

Fix every warning, or decide it is right. A verse meant to hold still (a pause, a silence) goes in the scene's
`quiet: ['4:9']` list, and the reply to the user says which verses and why.

Then read the sheets, aiming for two looks in all: one after painting, one after fixing everything that look
found. Write down every fault from a look before changing anything, and fix them in one edit; then render with `tools/preview.js`
and look only at the places you changed. A second round is only for what a reader would notice: a place that loses to Genesis, something
floating, cut off, unreadable or frozen. Leave small polish alone, and never do more than three rounds. Run `tools/scene.sh` once more
before committing, without looking at everything again. The lint can't judge
taste, so check each verse against its description and the brief: Is the moment readable at a glance, and
faithful? Is the top of the frame calm for the text? Do people stand on the ground, in front of what they should
be in front of? Is anything blotchy, muddy or blown out? Does any layer end in a hard edge, does the sun shine at
night, is fire cut off flat at its base?

With the people covered up, could you tell this story from its neighbours? If not, go back to "The picture".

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
node tools/checklist.js     # SCENES.md; tools/scene.sh has already made the still
```

**Add two lines to the book's page:** one under "Used", with the scene's places, viewpoints, hours and signature; one for whoever or whatever
is new (a person and their clothes, a painter), or what to do differently next. Keep the page under a page: shorten older lines.

**Check only this scene.** `tools/scene.sh` covers it: nothing else can have broken if only its own file, its line in the outline and its
script tag changed. Don't run the whole `check.js` or the browser tests; those are for changes to the engine or the page.
Then open the site at the story
(`open "index.html#GEN.4"`) and scroll through it once as a reader would.

Tell the user which story you painted and what makes its scene its own (light, framing, signature), show
two or three representative frames, list anything you chose to leave out or simplify, any `quiet` verses,
and any new shared characters, animals or materials you added. A new material belongs in `materials.js`
only once a second scene needs it.

### 8. Put it on the site

The live site is GitHub Pages, built from the branch `claude/peaceful-cray-q05qus`; the script below moves `main` along with it. When the owner has said to deploy as you go:

```bash
sh tools/deploy.sh MAT.15       # after committing; opens the page in a browser first, then pushes
```

Then open the live address yourself before saying it is live. Browsers keep old files for about ten minutes: tell the owner to reload if they see the old one.

When a stretch of work ends, bring `HANDOFF.md` up to date (what is live, what is next, what is unfinished and where), commit it, and tell the owner it is a good moment to start a
new session: everything the next one needs is in `HANDOFF.md` and this skill.
