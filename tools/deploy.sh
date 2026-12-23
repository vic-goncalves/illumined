#!/bin/sh
# Puts the committed HEAD on the live site: opens it in a browser first, then fast-forwards the branch GitHub Pages builds from.
#   sh tools/deploy.sh MAT.15 [LUK.3 ...]      the references to open
set -e
cd "$(dirname "$0")/.."
[ -n "$1" ] || { echo "usage: sh tools/deploy.sh REF..."; exit 1; }
[ -z "$(git status --porcelain)" ] || { echo "commit first"; exit 1; }
live=claude/peaceful-cray-q05qus
git fetch -q origin "$live"
git merge-base --is-ancestor FETCH_HEAD HEAD || { echo "the live branch has commits this one lacks: merge them first"; exit 1; }
node tools/page-load.js . "$@"
git push origin "HEAD:$live"
echo "pushed. The build takes about a minute; browsers may keep old files for ten. Then open https://vic-goncalves.github.io/illumined/#$1"
