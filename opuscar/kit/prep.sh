#!/bin/sh
# prep.sh <project>: copy the shared kit (engines, captions, Inter, logo) into a film project and write words.js from vo/words.json.
set -e
K=$(cd "$(dirname "$0")" && pwd); P=$(cd "$1" && pwd)
mkdir -p "$P/fonts" "$P/img"
[ -s "$K/fonts/Inter.ttf" ] || curl -sfL -o "$K/fonts/Inter.ttf" "https://raw.githubusercontent.com/google/fonts/main/ofl/inter/Inter%5Bopsz,wght%5D.ttf"
cp "$K/fonts/Inter.ttf" "$P/fonts/"; cp "$K"/*.js "$P/"
cp "$K/../../public/brand/lynxflow-wordmark.png" "$K/../../public/brand/lynxflow-icon.png" "$P/img/"
printf 'window.WORDS = %s;\nwindow.TIMING = %s;\n' "$(cat "$P/vo/words.json")" "$(cat "$P/vo/timing.json")" > "$P/words.js"
