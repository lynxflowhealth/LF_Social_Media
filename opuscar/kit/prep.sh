#!/bin/sh
# prep.sh <project>: copy the shared kit (engines, captions, Inter, logo) into a film project and write words.js from vo/words.json.
set -e
K=$(cd "$(dirname "$0")" && pwd); P=$(cd "$1" && pwd)
mkdir -p "$P/fonts" "$P/img"
G=https://raw.githubusercontent.com/google/fonts/main/ofl
[ -s "$K/fonts/InterTightwght.ttf" ] || curl -sfL -o "$K/fonts/InterTightwght.ttf" "$G/intertight/InterTight%5Bwght%5D.ttf"
[ -s "$K/fonts/DMMono-Medium.ttf" ] || curl -sfL -o "$K/fonts/DMMono-Medium.ttf" "$G/dmmono/DMMono-Medium.ttf"
[ -s "$K/fonts/Inter.ttf" ] || curl -sfL -o "$K/fonts/Inter.ttf" "https://raw.githubusercontent.com/google/fonts/main/ofl/inter/Inter%5Bopsz,wght%5D.ttf"
[ -s "$K/fonts/Jost.ttf" ] || curl -sfL -o "$K/fonts/Jost.ttf" "$G/jost/Jost%5Bwght%5D.ttf"
[ -s "$K/fonts/Anton.ttf" ] || curl -sfL -o "$K/fonts/Anton.ttf" "$G/anton/Anton-Regular.ttf"
[ -s "$K/fonts/ArchivoBlack.ttf" ] || curl -sfL -o "$K/fonts/ArchivoBlack.ttf" "$G/archivoblack/ArchivoBlack-Regular.ttf"
cp "$K"/fonts/*.ttf "$P/fonts/"; cp "$K"/*.mjs "$P/"; cp "$K"/*.js "$K"/*_mix.py "$P/"
cp "$K/../../public/brand/lynxflow-wordmark.png" "$K/../../public/brand/lynxflow-icon.png" "$P/img/"
printf 'window.WORDS = %s;\nwindow.TIMING = %s;\n' "$(cat "$P/vo/words.json")" "$(cat "$P/vo/timing.json")" > "$P/words.js"
