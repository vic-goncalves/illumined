#!/bin/sh
# Everything a painted scene needs, with one short answer: its syntax and its still first, then at once the lint, whether it
# moves, its verses, and how it compares.
#   sh tools/scene.sh ID OUT_DIR
# Leaves OUT_DIR/ID-sheet-*.png (its verses) and OUT_DIR/compare.png (its verses on the left, Genesis on the right).
id=$1 out=$2
[ -n "$out" ] || { echo "usage: sh tools/scene.sh ID OUT_DIR"; exit 1; }
cd "$(dirname "$0")/.." && mkdir -p "$out" || exit 1
rm -f "$out/$id"-sheet-*.png "$out/compare.png"
node --check "js/diorama/scenes/$id.js" || exit 1
node tools/thumbs.js "$id" > "$out/thumbs.log" 2>&1 || { cat "$out/thumbs.log"; exit 1; }
node tools/review.js "$out" "$id" > "$out/review.log" 2>&1 & a=$!
node tools/motion.js "$id" > "$out/motion.log" 2>&1 & b=$!
node test/check.js "$id" > "$out/check.log" 2>&1 & c=$!
node tools/compare.js "$out/compare.png" "$id" > "$out/compare.log" 2>&1 & d=$!
wait $a; ra=$?; wait $b; rb=$?; wait $c; rc=$?; wait $d; rd=$?
for name in review motion check compare; do echo "== $name"; head -c 2500 "$out/$name.log"; done
[ "$ra$rb$rc$rd" = 0000 ] || { echo "== something failed (review $ra, motion $rb, check $rc, compare $rd)"; exit 1; }
