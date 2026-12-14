#!/bin/sh
# Tiles a scene's preview PNGs (from tools/preview.js) into 3x4 contact sheets, 12 verses per sheet.
#   contact-sheet.sh DIR SCENE_ID   ->   DIR/sheet-0.png, DIR/sheet-1.png, ...
set -e
dir="$1"; id="$2"
[ -n "$dir" ] && [ -n "$id" ] || { echo "usage: contact-sheet.sh DIR SCENE_ID" >&2; exit 1; }
n=$(ls "$dir"/"$id"-*.png 2>/dev/null | wc -l | tr -d ' ')
[ "$n" -gt 0 ] || { echo "no $id-*.png in $dir; run node tools/preview.js $dir $id first" >&2; exit 1; }
sheet=0
while [ $((sheet * 12)) -lt "$n" ]; do
  ffmpeg -loglevel error -y -framerate 1 -start_number $((sheet * 12)) -i "$dir/$id-%02d.png" \
    -vf "scale=640:360:flags=neighbor,tile=3x4" -frames:v 1 "$dir/sheet-$sheet.png"
  echo "$dir/sheet-$sheet.png"
  sheet=$((sheet + 1))
done
