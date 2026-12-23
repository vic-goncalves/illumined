# Revelation

Read this instead of the older scenes. When a scene is finished, add a line: what it used up, and anything new.

## The place

Patmos is a bare black island in a dark sea; Asia and its seven cities lie east over the water. The visions are the largest things in the Bible:
John is at scale 1 (29 pixels) beside them, and that contrast is the book's look. He who sits on the throne is light and colour, never a figure.

## Who's who

- John is `patmosJohn`: old, white hair and beard, a honey robe. Defined in `patmos.js`.
- Angels are `angel` in white (`cloth: [0xffffff, 0xf4e8d4, 0xc4b4ac]`) with `D.REV.wings` behind them; the greatest are drawn with `D.REV.robed` in a layer.
- The risen Christ in the visions is `D.REV.robed`: white, gold girdle, white hair, a face that is only light.

## Shared painters, in `patmos.js` as `D.REV`

`pick` (a tone to a colour), `through(points, rough, seed)` (a skyline through points), `billows(L, rounds, lx, ly, cols)` (heaped cloud lit from a point),
`robed(L, cx, foot, h, { cols, hair, girdle, feet, arms })` (a tall figure facing us), `wings(P, x, y, k, dir, lift, t)`, `lampstand(k, h)`, `flame(P, t, x, y, k)`.

## Used

- 1, `patmos`: a black island with one man on it, by night, first light and grey day; a long stone vault; two walls of cloud with the sun between, over a crowd; out of a sea cave at
  dawn; seven golden lampstands standing on dark water with One in white among them. Its own: how small John is.
- 2-3, `letters`: seven cities, each one shape and colour: a rose street of columns in perspective with a lampstand in it; a blue cell with one shaft of day; a red hill with the altar of
  Pergamos; dyed cloths against the sun, with people behind them; grey-green burial mounds under a moon; a bronze door as high as a tower, open on a green valley; white terraces of
  water; an ivied arch at night. In its scene: `stone` (masonry tone), `paintStreet`, `paintPools`, the cup is `D.REV.cup`. Scene files load alphabetically in the tools, so take
  `D.REV = D.REV || {}` and call its painters only from `setup` and `frame`.
- 4-5, `throne`: a door of light in the clouds over black rocks; the throne on a sea of glass, under one emerald ring, the elders in two curved tiers (green and gold; dark for John's
  weeping); the four living creatures side by side, 176 px tall; a camera going down from heaven through caves; rings of angels on violet; sky, land, cave and sea in one cut.
- New in 4-5, in `throne.js` on `D.REV`: `fan` (a feathered wing), `living(k, 'lion' | 'calf' | 'man' | 'eagle', size)` with `drawLiving`, `lamb(P, x, y, k, dir, t)`, `book(P, x, y,
  sealed, open, k)`, `presence` and `emerald` (paint into a layer), `throne(k)`, `angel(k, h, { cols, arms, raise })` (a great angel in a layer), `harp` for `held`, `half` (a layer at half size).
- 6-7, `seals`: horsemen 146 px high across a streaming sky (white, red, black, sick green) over a low dark land; under an altar like a tower; between two cliffs full of dens, over a
  sea, with the sky rolled up; the round earth with an angel at each corner; twelve tribes in blocks at violet dawn; a white multitude back to the throne; springs in a green valley.
- New in 6-7, in `seals.js` on `D.REV`: `limb` (a round limb through points), `steed(k, frames, { h, cols, mane, head: 'lion', rider: { cloth, cloak, crown, item } })` (a galloping
  horse and rider, as layers) with `gallop`, `ITEM` (bow, sword, scales, none), `mirror` (a layer turned round, its glow kept; `D.flip` loses glow).
- 8-9, `trumpets`: a golden altar and a rope of incense beside seven angels on steps; a valley a third burnt; a burning mountain over ships; falls in three shelves of violet rock; sun and moon in
  one sky, a third dark; the pit under a column of turning smoke; a locust 230 px high against a low sun; four chained angels in the Euphrates; lion-headed horses; five idols in a ruin.
- New in 8-9, in `trumpets.js`: `D.REV.trumpet(L, x, y, angle, length, width)`; in its scene `herald` (an angel with a trumpet, sounding or at rest), `paintLocust`, `swarm`, the scrolling
  smoke in `pit`. An angel's wings in `D.REV.angel` are lifted by `raise` -1, folded by 0.8.
- 10-11, `little-book`: an angel in a mantle of cloud, fire for feet, astride a shore; his hand alone, holding the book down beside a pillar of fire; the temple front at violet evening, with a
  torchlit crowd passing in front; two witnesses in a dark wood between olives and lampstands; a city square by night, with a seven-headed shadow; ranges with villages taking the light over
  a bank of cloud; the open temple and the ark, framed in cloud.
- New in 10-11, in its scene: `pillarOfFire`, `paintHand` (a great open hand), `paintCity`, the ark with its cherubim in `paintArk`, `bolt` (lightning, in `post`). `D.REV.herald(k, h, blowing, warm)`.
- 12-13, `dragon`: the woman in the sun and a dragon 330 px long over violet hills; a red canyon with a green nook in its wall; war on heaped coral cloud; the leopard-beast standing in a grey-green
  sea; a colossal bronze image between two pylons by torchlight. The dragon at half size is `dragonSmall`.
- New in 12-13, in `dragon.js` on `D.REV`: `sevenHeads(L, x, y, { n, spread, len, r, s, cols, kind: 'dragon' | 'lion', mane, crowns, each })` and `beastHead`; in its scene `paintDragon`,
  `paintBeast` (six frames each, played with `cycle`), `asPaint` (before `D.heel`).
- 14-16, `vials`: a green peak white with people, the Lamb on top; angels over a country of fields seen from the air; ripe corn under one on a white cloud; a stone winepress among vines at red
  sunset; a sea of glass and fire before a temple; a coast (sea, river, hills, village) through four vials; a black stepped throne; a cracked river bed; a crowded city under storm cloud.
- New in 14-16, in `vials.js`: `D.REV.sickle(P, x, y, angle, size)`, `D.REV.goblet(P, x, y, k)`; in its scene `pour`, `vialAt`, `FROG`. `D.REV.openTemple(k)` is in `little-book.js`.
  Never call `f.light` inside a loop over rows: a hundred lights make a frame three times slower.
