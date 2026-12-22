# Leviticus

Read this instead of the older scenes. When a scene is finished, add two lines: what it used up, and anything or anyone new.

## The place

Israel is camped on the plain below Sinai in the spring after the Exodus: red granite, green after the rains. The tabernacle stands in
its court of white linen, the camp round it, the ash place outside the camp. The door of the tent and the gate look east, so the sun
rises before the door and sets behind the tent. From the gate, looking west: the lampstand is on the left inside, the table on the
right, and north, where the flock is killed, is on the right. Ashes lie on the altar's east side.

Painters, all in the cookbook: `D.paintTabernacle` (the tent from the side), `D.paintTentFront` and `D.paintCourtWalls` (the court from its gate), `D.paintHangings`,
`D.paintAltar` with `D.drawAltar`, `D.paintHolyPlace` with `D.drawLamps` (before the veil), `D.drawCloud`, `D.paintCamp` with `D.drawCamp`
(the camp from a hill), `D.paintAshHeap`, `D.drawVessel`, `D.beasts` (cow, sheep, goat, true to size). Nobody has painted the inside of the Most Holy Place.

## Who's who

- Priests, always white: `cloth: [0xfffaf0, 0xe8e0d4, 0xb4acb0], turban: [0xfffaf0, 0xc8c0c4]`. Aaron is `aaron`, Eleazar `eleazar`, Ithamar `japheth`.
- Moses is `moses` in his own clothes, with `hold: 'staff'`. The elders: `abram jacob laban reuel isaac`, with `old: true`.
- A man who brings an offering is `boaz`, `jacob` or `lot`, a woman `ruth`, a herdsman `jabal`, each story in other colours. So far: teal, terracotta, yellow,
  blue and red men; blue and orange women; indigo, rust and saffron men, a rose woman (5-6); a ruler in purple, `[0xa870c4, 0x784898, 0x4c2c68]`, with a cream turban.

## Used

- 1, `burnt-offering`, dawn to night: the plain at dawn, the court from the side by morning, a pasture high above, north of the altar in honey light, doves
  in an acacia at dusk, the east side by night. Its own: one column of smoke, and a green Sinai under red granite.
- 2, `grain-offering`, the land itself (Shiloh, terraced hills): an old olive, sunrise in the gate, a baking yard before dawn, a honey crag, a hillside of
  wheat, the white salt shore, green barley at sundown. Its own: terraces and grain.
- 3, `peace-offering`, the plains by Jordan: a lake below an oak, the tent mirrored in a river by day and by moon, a palm grove, sunrise from inside
  the tent door, a gorge with a waterfall, a plain of hearths under the stars. Its own: water.
- 4, `sin-offering`, looking west from the gate, dawn to stars: white walls running back to the tent under a snow mountain; before the veil by lamplight;
  the ash place outside the camp under a blossoming almond. Its own: the veil, and falling petals.
- 5:1-6:30, `trespass-offering`, dawn to dusk: a red stone arch above the camp, the tent seen through it; the altar and its woodpile under one bare
  mountain, by day, night and first light; close beside the tent's long side, morning to dusk. Its own: the arch, silver paid on a stone, the tall fire alone.
- 7, `priests-portion`, morning to dusk: the court over its own south wall from a flowering slope, under green snow-tipped mountains; a family's cloth on a
  hillside by an oak, through a day, a night, the morrow and the third day; a herd on a golden brow before a great low sun. Its own: the days passing, fire on Sinai.
- 8, `priests-ordained`, dawn to the seventh dawn: a long hillside the congregation comes down to the tent in the valley; the court looking north, the
  tent, laver and altar in one wide world under a great oak behind the wall. Its own: the high priest's garments, put on piece by piece.
- 9, `altar-fire`, dawn to dusk: a green bowl of hills with the people on both its slopes and the tent at its heart, under one red mountain; the altar
  on a green mound with an earthen ramp, before blue cliffs and a pink tamarisk. Its own: the ramp, and fire running from the tent to the altar.
- 10, `strange-fire`, coral dusk to full moon: the tent seen between the gate's drawn curtains; a long hillside above the camp with an acacia, in the
  afterglow; beside the altar under a snow mountain by moonlight, and palms by a stream past the wall's end. Its own: the curtains, the brothers carried in their coats.
- New in 10, in its scene: `paintCurtains` (the gate, drawn aside), `drawWrapped` (a body in a coat), `loaves`, `morsel`. Mishael `joshua` in teal, Elzaphan `gideon` in ochre.
- New in 9: `D.highPriest` (shared), Aaron in all his garments. On the mound people walk in two lanes, one `drawCast` for each.
- New in 8, in its scene: `paintLaver`, `vestments` (blue robe, ephod, breastplate, mitre) with `clothed` to put them on a cast entry; Nadab `son`, Abihu `seth`.
- New in 7, in its scene: `loaf`, `wafers`, `meat`, `hide`, all for `held`. `D.smooth` does not clamp: a land line made with it swings up past its end.
- Next time: `stone` marks above 0.7 turn a ground to rubble; carried things need 15 pixels or more, darker than what is behind them.
- Taken as ideas: fat and smoke rising at sundown, hands laid on a beast's head, the bowl carried round the altar, the family meal, the altar under stars. Show them from somewhere new, or show something else.
