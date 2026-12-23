#!/bin/sh
# Puts the committed HEAD on the live site: opens it in a browser first, then fast-forwards the branch GitHub Pages builds from, and main with it.
#   sh tools/deploy.sh MAT.15 [LUK.3 ...]      the references to open
set -e
cd "$(dirname "$0")/.."
[ -n "$1" ] || { echo "usage: sh tools/deploy.sh REF..."; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "commit first"; exit 1; }
live=claude/peaceful-cray-q05qus
for b in "$live" main; do
  git fetch -q origin "$b"
  git merge-base --is-ancestor FETCH_HEAD HEAD || { echo "$b has commits this one lacks: merge them first"; exit 1; }
done
node tools/page-load.js . "$@"
git push --atomic origin "HEAD:$live" HEAD:main
echo "pushed. The build takes about a minute; browsers may keep old files for ten. Then open https://vic-goncalves.github.io/illumined/#$1"
