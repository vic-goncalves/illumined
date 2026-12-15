# Illumined

Read the Bible (King James Version) beside pixel-art dioramas that follow the story as you scroll.
Open `index.html` in a browser; no build step or server needed.

- `SCENES.md`: the checklist of every story in the Bible, ticked when its scene is painted.
- Notes and highlights are saved in your browser. Use **Notes → Export** to keep a backup.

## Adding a scene

A scene is one continuous world for a story (an outline segment), choreographed verse by verse.

The full brief, for people and for Claude, is `.claude/skills/paint-scene/SKILL.md`: each scene needs its own framing.

1. Add a file in `js/diorama/scenes/`. It has:
   - `verses`: one line per verse describing what happens in the scene (these also fill `SCENES.md`);
   - `setup(k)`: paint layers once; `frame(f, s, assets)`: compose them every frame; `post(f, s)`: light effects.
   - `s.p('2:8')` eases from 0 to 1 once that verse is reached (and back if the reader scrolls up);
     `s.track(key, target, seconds)` eases any value; `s.cur` and `s.vt` are the current verse and time in it.
   - Colours come from `D.PAL` (honey, terracotta, wood, greens, blues). People and animals come from
     `js/diorama/characters.js`, plants from `js/diorama/nature.js`, sky and walking from `js/diorama/materials.js`, and
     land, mountains, dwellings and light from `js/diorama/land.js`; what makes the story its own is painted by the scene.
   - `textArea: 'top'` keeps the top of the frame calm: the current verse is set there.
2. Add its `<script>` tag to `index.html`, and put the scene id on its story in `data/outline.js`.
3. `node tools/review.js /tmp/review <id> --neighbours` runs the lint (verses that don't change, figures that
   are hard to see or cut off, scenes that look like another in the same book; other scenes' renders are cached
   in `.cache/lint`), times every frame, and writes contact sheets of the scene and its neighbours.
   `node tools/preview.js /tmp/preview <id>` renders every verse full size.
4. `node tools/checklist.js` to update `SCENES.md`, then `node test/check.js <id>` (no id renders every scene).

## Other commands

- `node tools/build-bible.js`: re-download the KJV text into `data/`.
- `PLAYWRIGHT=<path to playwright-core> node test/browser.js [screenshot dir]`: browser checks with local Chrome.
