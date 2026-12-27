# Where things stand

For whoever picks this up next, in a fresh session. Updated 27 December 2026. Keep it under a page.

## Start here
- Work from **`main`**: it has everything. GitHub Pages builds the live site from `claude/peaceful-cray-q05qus`; `tools/deploy.sh` pushes to both, so they stay the same.
- Painting: use the `paint-scene` skill (`.claude/skills/paint-scene/SKILL.md`). It holds the style, the recipe and the tools. Open `references/genesis.png` and `references/gospels.png` first.
- Deploying: commit, then `sh tools/deploy.sh MAT.15`. Check the live address before calling it live.

## What the owner wants
- Scenes as beautiful as Genesis 1-6. The older Matthew 1-8 are not a guide, except for who people are.
- Keep going without stopping to ask, deploy each finished story, and use several painters for books that don't touch each other.

## Live
Matthew 9-11, 12:1-21, 13 and 14; Luke 1-2; John 1-5; Acts 1-4; Revelation 1-7 (besides Genesis, Jonah, Isaiah 45, parts of Exodus and Leviticus, and the older Matthew 1-8).
`SCENES.md` has the full checklist.

## Next
1. **Matthew**, no painter on it: 12:22-50 (The Sign of Jonah), then 15:1-16:12 (Crumbs and Signs), then 16:13 on. The outline's segments from 16:13 are long: split them first
   (16:13-17:27, 18, 19-20, 21, 22-23, 24, 25, 26:1-35, 26:36-75, 27:1-31, 27:32-66, 28).
2. **Luke, John, Acts, Revelation**: one painter each, on `paint/luke`, `paint/john`, `paint/acts`, `paint/revelation`, begun again on 23 December from Luke 3, John 6, Acts 5 and
   Revelation 8. Each pushes its branch after every finished story. Bring in what is new with `python3 tools/merge-painters.py luke:LUK john:JOH acts:ACT revelation:REV`,
   look at it (`tools/survey.js`), check it, commit, deploy. How to run painters: `references/painting-many.md` in the skill.
   See whether those painters are still pushing (`git log -1 --format=%cr origin/paint/luke`) before starting another on the same book.
3. **Mark** and the letters: nothing begun.

## Phone
The scene is a square that follows the people the verse names (`js/diorama/camera.js`, README "On a phone"); full screen lies sideways. New scenes get this by themselves:
name people in `verses`, and draw them with `D.person` or `D.drawCast`. Look at a new scene with `node tools/square.js OUT ID`; a `focus` in the scene overrides a verse.

## Not done
- `tools/lint.js` without `--alone` (does a scene look too much like another in its book?) has not been run on anything from Matthew 9 on. It takes about 20 minutes: run it once a book is finished.
- The scripts in `index.html` have no version on them, so browsers keep old files for up to ten minutes after a deploy. The owner saw this as "not live". Offered, not yet asked for: a
  version on each address so an update shows at once.
