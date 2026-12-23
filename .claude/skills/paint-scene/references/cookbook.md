# Cookbook: what there is to draw with, and how to call it

This answers what used to take reading the source. **Don't print `characters.js`, `land.js`, `materials.js`, `objects.js`,
`nature.js` or a whole scene**: everything printed is carried through every later step. If something is missing here, read the one
function (`sed -n '/D.paintTent = /,/^  };/p' js/diorama/land.js`), then add a line here.

## The wiring of a scene

Only the wiring: the composition, colours and places are yours to invent.

```js
(function (D) {
  'use strict';
  const { PAL, h2, vnoise, bayer, clamp, mixc } = D;
  const num = (ref) => Number(ref.split(':')[1]);                 // verse number, for a one-chapter story
  const placeOf = (n) => (n <= 6 ? 'court' : 'road'), skyOf = (n) => (n <= 6 ? 'noon' : 'dusk');
  const SKIES = {                                                  // five colours, top to horizon, and the light on everything
    noon: { cols: [0x4c84b8, 0x7cacc8, 0xb0ccd0, 0xdce0cc, 0xf4e8c8], amb: [1, 0.97, 0.9] },
    dusk: { cols: [0x343868, 0x645880, 0xa07084, 0xdc9878, 0xf8c484], amb: [0.7, 0.62, 0.7] },
  };
  function road(f, s, A, t, v, n) {
    f.camera(0);
    D.shine(f, 396, 70, { r: 11, halo: 140 });
    f.layer(A.far, 1, { x: -40, y: 84 });                          // layers are 40-80 px wider than the frame, drawn at a negative x
    f.layer(A.land, 1, { x: -40 });
    const P = f.at(1);                                             // a painter, for anything that moves
    D.flock(P, t, 5, 60, 0x6c6470);
    D.place(f, A.oak, 92, 224);                                    // stands at (x, foot row), with a shadow
    D.drawCast(f, s, A.mem, {
      moses: { x: v > 0.8 ? 300 : 140, y: 226, scale: 2, dir: 1, look: v > 3 ? 'up' : 'ahead', hold: 'staff' },
    }, { moses: 140 }, { walk: () => ({ pace: 34, max: 6 }), wind: 0.5 });   // a person missing from the starts is never drawn
    f.light(140, 190, 80, 0.4 + Math.sin(t * 1.3) * 0.05, 1);
  }
  D.scene({
    id: 'my-scene', textArea: 'top',
    verses: { '1:1': 'What the reader sees happen.' },             // every verse, in order
    setup(k) { return { mem: {}, ...paintLayers(k) }; },
    frame(f, s, A) {
      const t = s.now, v = s.vt, n = num(s.cur), where = placeOf(n);
      f.place(where);
      D.daylight(f, s, SKIES, skyOf(n), 150, 2);                   // 150: the horizon row
      f.haze = 0.08; f.wash = 0.4;
      ({ court, road })[where](f, s, A, t, v, n);
    },
    post(f, s, A) {},                                              // light effects only: D.haze, D.shaft, D.particles, D.rise
  });
})(globalThis.Diorama);
```

- One frame function for each place. A verse's action hangs on `v` (seconds into it): `x: v > 1 ? 300 : 140` walks, `hand: v > 2 ? [6, -19] : null` lifts.
- Someone who comes back in another place needs a new key (`hmoses: { person: 'moses', … }`), or they start from where they last stood.
- Something in a hand: `held: (P, x, y, dir) => D.drawVessel(P, x + dir * 4, y, 5, 1)` in a cast or crowd entry. It is drawn at the front hand wherever the person
  walks, turns or reaches, at any scale; the arm stays held out (`hand` to change how). Never work the place out from the person's x.
- Leave `y` out of a cast entry and pass `feet: (x) => row` when they walk on a slope or a ramp.

## Land

```js
const far = k.layer(560, 110), land = k.layer(560, 270);
D.paintRange(far, { ridge: D.ridge(11, 34, 30, 110, 0.4), cols: [0xb8c4d4, 0x9cacc4, 0x8094b0, 0x6c809c], foot: 0xdcdcd0, grain: 22, light: -1, seed: 11 });
D.paintLand(land, {
  top: 0, line: (x) => 170 + Math.sin(x / 80) * 6, seed: 12,       // where the ground begins, at each x
  cols: [0xd4d898, 0xb4bc74, 0x94a45c, 0x74884c, 0x5c6c40],        // far and pale to near and rich; or (x, y) => such a list, for patches of soil
  marks: [['grass', 12, [0xe4e8a8, 0xa4b068, 0x5c6c40]], ['stone', 4, [0xf4ecdc, 0xb8ae9c, 0x78706a]], ['grass', 2.4, [0xe8a088, 0xc85c54, 0x804440]]],
  over: (x, y, p) => D.trail(x, y, 236 + Math.sin(x / 34) * 4, 3 + p * 5, [0xecdcb8, 0xccb48c], 13),   // a path; false leaves the pixel empty
});
```

`D.ridge(seed, base, height, length, rough)`; where it goes above row 0 the peaks are cut off flat, so keep the highest peak 6 rows below the top: a lower base, or a taller layer (the lint warns when a cut shows). `paintRange`: `cols` lit, mid, shade, deep; `light` -1 sun on the left, 1 right; `grain` 14 near to 28 far;
`snow` rows of snow; `strata` band height. It fills everything under its ridge. `marks`: `grass`, `stone`, `ripple`, `crack`, `clod`, with how many per 1000 pixels
(2 sparse, 12 lush); the third line above is wild flowers. Colours that worked: spring as above; loess `[0xe8c4b0, 0xd8a894, 0xbc8878, 0x986860]`; desert
`[0xf8e4b8, 0xecd0a0, 0xd8b88c, 0xc0a078, 0xa48868]`; grey stone `[0xd0ccc4, 0xb0aca8, 0x8c8a8c, 0x6c6c74]`.

Grass in the wind, over any land: `D.windGrass(P, t, [0, 480, 190, 266], [0xe4e8a8, 0xa4b068], { count: 120, seed: 63, on: (x, y) => !onPath(x, y) })`: the box `[x0, x1, y0, y1]`,
the colour in a gust and at rest; `on` keeps it off a path or a pool.

## Trees, weather, light

- `D.paintPlant(k, kind, seed, size, cols)` returns a layer for `D.place`. At size 1: `oak` 128 x 104, `acacia` 96 x 66, `tamarisk` 72 x 62, `date` 72 x 92 (a palm),
  `cypress` 22 x 66, `broom` 44 x 30, `papyrus` 54 x 62, `thorn` 40 x 28. An olive is an oak at 0.5 in `[0xc4ccac, 0xa0ac8c, 0x7c8c70, 0x607058, 0x485444]`; one great tree is an oak at 1.5 to 1.9.
- `D.paintGrove(L, { trunks, girth, base: (x) => row, bark, leaf, canopy, gap: [from, to], seed })`: a wood, in two or three layers.
- `D.paintCloud(L, 'cumulus' | 'cirrus' | 'bars' | 'scales', seed, cols, cover)` on a wide layer (900 x 70), then `D.drift(f, t, L, 0.1, 3, { y: 10 })`.
- `D.shine(f, x, y, { r, halo, veil })` by day; otherwise `D.overcast(f)`. `D.moon(f, x, y, phase, r)`. `D.makeStars(120, 520, 150)` in setup, `D.drawStars(f, t, stars, 0.8)`.
- `D.drawSea(f, t, row, [crest, light, mid, deep], rough)`. A still pool or river: paint it in the land, then `f.water(x0, y0, x1, y1, bankRow, 1)`.
- A fire on an altar: `A.smoke = D.drawAltar(f, t, A.altar, x, footRow, k)` draws the altar from `D.paintAltar` with its fire standing in it and its light; `k` 0 out, 0.2 embers, 1 a blaze. It returns where the smoke starts, for `D.rise`.
- Any other fire: `D.fire(P.as('fire'), t, x, y, w, h, 1)` with `f.light(x, y - 6, 110, 1, 1)`. Smoke, in `post`: `D.rise(f, t, x, y, 4, 1, 60, 0xf0c090)`: half width, thickness, lean, colour.
- In `post`: `D.haze(f, t, y0, y1, colour, 0.2, 6)`, `D.shaft(f, t, x, y, 0.5, { spread: 30, lean: 40, color })`.

## People and animals

`scale` 1 is 29 px tall, 2 is 58. Options for `D.person`, cast entries and crowds: `who` (in a cast: the key, or `person`), `dir` 1 or -1, `pose` `stand walk work reach raise kneel sit lie`,
`look` `ahead up down`, `hand: [dx, dy]` (forward and up from the feet, before scaling: `[8, -20]` raised, `[7, -13]` held out, `[4, -15]` to the chest),
`hold` `staff jar sack baby wood knife hammer censer fire`, `cloth: [light, mid, dark]`, `turban: [light, shade]` (gold `[0xf4d070, 0xc89038]` is a crown), `smile`, `old`,
`figure: 'crowd'` or `'vision'`. Never pass `who: undefined`. `raise` looks like antlers above scale 1.

`who`, women marked *: adam eve* cain abel seth lamech adah* zillah* jabal jubal naamah* enos noah shem ham japheth wife* son daughter* terah abram sarai* lot nahor haran milcah* pharaoh
egyptian melchizedek eliezer hagar* ishmael visitor angel angel2 abimelech phichol isaac rebekah* laban bethuel rachel* leah* zilpah* bilhah* esau jacob joseph taskmaster amram
jochebed* miriam* princess* moses reuel zipporah* aaron eleazar joshua gideon naomi* ruth* boaz hannah* eli samuel saul david jonathan elijah elisha ahab jesus magdalene*
joanna* marymother* peter cleopas disciple jonah tamar*. Priests in white: `{ person: 'eleazar', cloth: [0xfcf8ec, 0xe4dcc8, 0xb4aa98] }`. Someone new who belongs to one story:
`D.PEOPLE.haman = { ...D.PEOPLE.lot, cloth: [...] }` in that scene.

```js
D.drawCrowd(f, s, A.mem, 'people', 40, (i) => {                    // null: not here in this verse
  const knot = [70, 180, 330, 410][i % 4];                         // clusters with gaps, never a row
  return { x: Math.round(knot + (h2(i, 45) - 0.5) * 50), y: Math.round(196 + h2(i, 46) * 40), scale: 1, ...D.idle(t, i, i % 2 ? 1 : -1) };
}, { dur: 1.5 });
```

Small idle movements: spread `...D.idle(t, i, dir)` into what a crowd or cast entry returns, after `x` and `y`, and anything of the verse after that. It gives `dir`, `look` and `hand`: in their own time
each looks down or up, turns to a neighbour, or lifts a hand to speak.

`D.creature(P, kind, x, y, { dir, pose: 'graze', frame: t * 3 })`: `sheep ox goat donkey deer calf` (all but calf graze), `lion` (`rest`), `rabbit lizard`; `D.camel(P, x, y, { dir, pose, frame })`.
Bigger: `D.scaled(P, x, y, 2)` as the painter; true to size beside people at scale 1 or 2, `D.beasts(k, 'cow' | 'sheep' | 'goat', cols, z)` in setup, `z` 1 or 2; then
`D.drawBeast(f, B, x, y, { dir, pose: 'stand' | 'graze' | 'down' | D.gait(t, walking), name, show })`; `name` for the one the verse is about. Five coat colours, light to dark.
A grazing flock: `D.drawFlock(f, t, 'sheep', 12, [x0, x1, y0, y1], { seed: 5, scale: 1 })` in loose knots, grazing, looking up and walking on; `A.sheep` from `D.beasts` in place of `'sheep'` for one true to size.

## Buildings and things

- `D.paintTent(k, { w: 84, h: 36, poles: 3, cols: [light, mid, dark], stripe, shut, open: [0.12, 0.88] })` returns a layer. `D.paintHouse(L, x, base, { w, h, cols: [4], windows: [[4, 9]], door, brick })`.
- `D.paintTown(L, { rise: (x) => 20, rows: 3, seed, cols: [4], haze: 0.35, hazeCol, lit: 0.4, x0, x1 })`: houses 18 to 40 px wide, standing on the layer's bottom.
- **The tabernacle:** `D.paintTabernacle(k, size)` (300 px long at 1, door to the right), `D.paintAltar(k, width)`, both layers for `D.place`; `D.paintHangings(L, x0, x1, base, height, step, [gateFrom, gateTo])`;
  `D.drawCloud(P, t, x, row, halfWide, high, fire)` over it, `fire` 1 at night. Colours in `D.TABERNACLE`: `LINEN BRONZE DYED SKIN_RED`. Used in `burnt-offering.js`.
- **The court from its gate, looking west:** `D.paintCourtWalls(L, farRow)` on a 560 x 270 layer drawn at x -40, `D.paintTentFront(k)` for `D.place` (104 x 62).
  **Inside it:** `D.paintHolyPlace(k)` returns `{ room, lampstand, incense, table }`, for people at scale 2: `room` is the whole frame (the veil between `D.HOLY`
  `WIDE ROOF FLOOR`), the others go to `D.place` at about (82, 230), (258, 222), (404, 226); `D.drawLamps(P, t, 82, 230)` lights the lampstand. Used in `sin-offering.js`.
- `D.drawVessel(P, x, y, half, fat, kidneys)` a bronze bowl or dish; `D.paintAshHeap(k)` for `D.place`; the camp from a hill: `D.paintCamp(k, [cols, cols])`, then
  `D.drawCamp(f, t, camp, x, y, depth, dark, (i) => lampLit)`, 280 px wide, all in `sin-offering.js`.
- `D.highPriest(entry)` puts the robe, ephod, breastplate and mitre on a cast entry that has a `name`, `scale` and `hand`; `held` still works. Used in `altar-fire.js`.
- `D.drawArk(f, t, x, y, dir, k, still)` the ark of the covenant on its poles; `D.drawHorse(P, x, y, k, dir, [lit, body, shade], t, run)`; `D.paintArk` Noah's.
- `D.paintShip`, `paintWhale`, `paintBull`, `paintThrone`, `paintBooth`, `paintJar`, `paintZiggurat`, `paintCityWall`: see the end of `engine.md`.

- `D.paintArchway(L, { x0, x1, spring, rise, floor, ring, cols: [5 or 6, lit to dark], seed })`: a dark wall with one arch to look out of. `D.paintBarley(L, count, tall, size, [4], seed)`:
  standing corn from the layer's foot. `D.paintBoat(k, width, sail)` returns `{ back, front, deck, h }`: back, people, front. `D.paintVillage(L, { x0, x1, base, cols: [4], rows, seed, lit })`:
  a village far off. `D.footGrass(L, row, [3], seed)` after `D.paintGrove`, so trunks don't end in a cut. All used in `arise.js`.

## Something new to draw

One tone for each pixel, from form, grain and seams, then a light dither:

```js
const pick = (cols, tone, x, y) => cols[clamp(Math.floor(tone + bayer(x, y) * 0.7), 0, cols.length - 1)];
// u, v: 0 to 1 across and down the thing. Light from the upper left; seams a step darker; the top edge lightest.
let tone = 0.6 + u * 1.2 + v * 1.4 + (vnoise(x / 9, y / 5, seed) - 0.5) * 1.1;
if (y % 5 === 4) tone += 1;                                        // a seam between planks or courses
L.put(x, y, y === top ? 0xe0bc8c : pick([0xc89c70, 0xa47850, 0x80583c, 0x5e4030, 0x402c26], tone, x, y));
```

Weathered wood is the list above; honey stone `[0xf0e0c0, 0xd8c09c, 0xb89c7c, 0x907460, 0x64504a]`; mud brick `[0xf0d4a4, 0xd8b484, 0xb48c68, 0x84644f]`; bronze `[0xffd08a, 0xd8944e, 0xa8663a, 0x784430]`.
