# Several painters at once

Only when the owner asks for it. Books are isolated, so give each painter one book, a worktree of its own and a branch `paint/<book>`:

```bash
git worktree add -b paint/<book> ../wt/<book>                  # a new book
git worktree add ../wt/<book> paint/<book>                     # one already begun: fetch the branch first
```

Four painters on two cores is the most that works. Tell each one: its worktree, its book and the first unpainted story, the book's character in a sentence, and to follow this file and `SKILL.md`.

## Rules for a painter
- Work only in your worktree. Change only your scene files, their stills, your book's page in `references/books/`, your book's lines in `data/outline.js` and the script tags in `index.html`.
  Never the shared files (`js/diorama/*.js`, `tools/`, `test/`, `css/`): new painters and people stay in your scene.
- `D.PEOPLE` keys and scene ids are unique across the site (`ls js/diorama/scenes`).
- After each finished story commit, then `git push -q origin paint/<book>`: that branch only. Never commit half a scene.
- Previews go to `/tmp/<book>/`. Don't run `tools/scene.sh`, `tools/review.js`, `tools/checklist.js` or `tools/lint.js` without `--alone`: they render every scene.
- An outline segment of more than about 60 verses in several places is split into stories of 20 to 50, the first keeping its start.
- Go through the book in order until it ends or the usage limit does.

## Bringing it together
```bash
python3 tools/merge-painters.py luke:LUK john:JOH acts:ACT revelation:REV     # finished scenes only; remembers what it took
node tools/survey.js /tmp/look.png 8 <new ids>                                # look at all of it before it goes out
node test/check.js <id>                                                       # for each; must end in ok
node tools/checklist.js && git add -A && git commit && sh tools/deploy.sh LUK.3 ACT.5
```
