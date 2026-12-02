#!/bin/sh
# Rebuild "Three things to bring" (midday advocacy 6, Pictogram Motion). Needs vo/take1.mp3 (committed), LIB (Lemo-Opuscar, core+voice tiers), ffmpeg 7+.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-/root/lemo-opuscar}; export LIB; PY="$LIB/.venv/bin/python"; T="$HERE/../tools"
G=https://raw.githubusercontent.com/google/fonts/main/ofl
[ -s "$HERE/fonts/InterTightwght.ttf" ] || curl -sfL -o "$HERE/fonts/InterTightwght.ttf" "$G/intertight/InterTight%5Bwght%5D.ttf"
[ -s "$HERE/fonts/DMMono-Medium.ttf" ] || curl -sfL -o "$HERE/fonts/DMMono-Medium.ttf" "$G/dmmono/DMMono-Medium.ttf"
"$PY" "$T/vo_critique.py" "$HERE/vo/take1.mp3" "$HERE/lines.json" "$HERE/vo/take1_critique.json" --offset 0.15 --alias "3=three" || true
"$PY" "$T/vo_fix.py" "$HERE/vo/take1.mp3" "$HERE/vo/take1_critique.json" "$HERE/vo/take1_edit.wav" --level --trim-tail
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers 3 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/adv6-pictogram.mp4" 30 1
"$PY" "$T/vo_critique.py" "$HERE/adv6-pictogram.mp4" "$HERE/lines.json" "$HERE/out/final_critique.json" --alias "3=three" || true
