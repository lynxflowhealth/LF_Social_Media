#!/bin/sh
# Rebuild "How your reading travels" (evening lesson 2, Transit Map). Needs vo/take1.mp3 (committed), LIB (Lemo-Opuscar, core+voice tiers), ffmpeg 7+.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-/root/lemo-opuscar}; export LIB; PY="$LIB/.venv/bin/python"; T="$HERE/../tools"
[ -s "$HERE/fonts/Inter.ttf" ] || curl -sfL -o "$HERE/fonts/Inter.ttf" "https://raw.githubusercontent.com/google/fonts/main/ofl/inter/Inter%5Bopsz,wght%5D.ttf"
"$PY" "$T/vo_critique.py" "$HERE/vo/take1.mp3" "$HERE/lines.json" "$HERE/vo/take1_critique.json" --offset 0.15 || true
"$PY" "$T/vo_fix.py" "$HERE/vo/take1.mp3" "$HERE/vo/take1_critique.json" "$HERE/vo/take1_edit.wav" --level --slow l4=0.9 --slow l6=0.95 --slow l8=0.92 --slow l9=0.92 --trim-tail
"$PY" "$T/vo_critique.py" "$HERE/vo/take1_edit.wav" "$HERE/lines.json" "$HERE/vo/take1_edit_critique.json" --offset 0.15
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers 3 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/eve2-cellular.mp4" 30 1
"$PY" "$T/vo_critique.py" "$HERE/eve2-cellular.mp4" "$HERE/lines.json" "$HERE/out/final_critique.json" || true
