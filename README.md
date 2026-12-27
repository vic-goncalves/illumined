# Pixel Bible

Read the Bible (King James Version) beside pixel-art dioramas that follow the story as you scroll.
Open `index.html` in a browser; no build step or server needed.

- **Home** has one thing to read now (today's part of your plan, or where you left off), today's chapters to tick off, and recent passages.
- **Plan** is the whole schedule, today first.
- **History** (from Home) is what you read on which day, with the past year at a glance.
- **A plan** is what to read and how many chapters a day. A missed day waits for you.
- **The whole Bible** opens from the box in the header: the books, what you've read (a square for every chapter, deeper each time) and what is unread, under a search for a reference or any words. Looking a passage up keeps your place: Home continues from it.
- **Aa**, beside the chapter's name, sets how to read (Immersive: a verse at a time under its scene; Read: the chapter beside the scene; Study: the
  chapter beside your notes), and the text size. Every mode keeps your verse.
- **Settings** (the gear) has your account, the same reading choices, the colours, and backups. Done goes back to where you were.
- **Keyboard**: `/` or `⌘K` opens the box, which also takes actions by name ("dark", "note"); `?` lists them all with their keys.
  Arrows and Enter work on every screen. In a book, a number is enough: `8:28`.
- **Finish chapter** ends a chapter: it is marked as read and the next one opens. Opening one marks nothing.
- `tools/icon.js`: draws `icon.svg` and `icon.png`.
- `SCENES.md`: the checklist of every story in the Bible, ticked when its scene is painted.
- Notes, highlights, plans and reading history are saved in your browser. Use **Notes → Save a copy** to keep a backup.

## On a phone

- A verse at a time, a swipe turns to the next. The scene is a square, giving up height only for a verse too long to fit under it, that follows whoever the verse is about (`js/diorama/camera.js`). It is worked out from where the scene draws its people and which of them the
  verse's line in `verses` names, so every scene has it with nothing to paint or set. When two who matter stand too far apart it visits one, then the other; with no one there it looks slowly around.
- A scene can say where to look instead: `focus: { '1:3': 240, '1:16': [120, 360] }`, columns of the 480 (several are visited in turn).
- `node tools/square.js OUT_DIR ID` shows the square on every verse. `node test/camera.js` checks it.
- Full screen is the scene, sideways, over the whole screen: what doesn't fit its shape falls outside, and the camera keeps the people in (also up and down). On an iPhone only
  a site opened from the Home Screen loses the browser's bars (`app.webmanifest`). Turning the phone opens and closes it; the button does too, and works with the screen's rotation locked. Tap or swipe for the next verse.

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
4. `node tools/thumbs.js <id>` for the still used on the home page, `node tools/checklist.js` to update `SCENES.md`, then `node test/check.js <id>` (no id renders every scene).

## Signing in

Google sign-in goes through `server/`, a small Cloudflare Worker with a D1 database, built the way Setbook's is. It is off until `js/config.js` has the server's address, and only works on a web address, not from a file.

1. In `server/`: `npm install`, then `npx wrangler d1 create pixel-bible`. Put the id it prints in `wrangler.jsonc`, then `npm run migrate:remote`.
2. At https://console.cloud.google.com/apis/credentials create an OAuth client ID of type **Web application** with the redirect URI `https://pixel-bible.vic-goncalves.workers.dev/v1/auth/google/callback`. Put the client ID in `wrangler.jsonc`.
3. `npx wrangler secret put GOOGLE_CLIENT_SECRET`, then `npm run deploy`.
4. Put the server's address in `js/config.js`.

`js/account.js` signs in and saves; `js/sync.js` merges what two devices did. Test with `npm test` in `server/`, and `node test/account.js`.

## Other commands

- `node tools/build-bible.js`: re-download the KJV text into `data/`.
- `PLAYWRIGHT=<path to playwright-core> node test/browser.js [screenshot dir]`: browser checks with local Chrome.
- `PLAYWRIGHT=<path to playwright-core> node test/reader.js [screenshot dir]`: the reading modes, through Mark 4:35-41.
- `PLAYWRIGHT=<path to playwright-core> node test/home.js [screenshot dir]`: home, search, plans, note ranges, view, export and import.
- `PLAYWRIGHT=<path to playwright-core> node test/keys.js`: the whole app by keyboard.
- Settings, Debug: puts a button on every scene (key X) to flag it for redesign. The setting and the flags stay in this browser; Copy in Settings gives the list.
- `PLAYWRIGHT=<path to playwright-core> node test/scenes.js`: the Scenes page, which tracks how much of each book is painted.
- `PLAYWRIGHT=<path to playwright-core> node test/flags.js`: flagging scenes for redesign.
- `node test/helpers.js`: the shared one-line painters (grass, crowds, flocks, the altar's fire, held things) and the lint's flat-top check.
- `node test/plans.js`: the rules for passages, plans and coverage.
