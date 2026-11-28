#!/bin/sh
# Rebuild "Monday sends the bill" (evening lesson 7, Mid-century Cartoon). Needs vo/take1.mp3, LIB (Lemo-Opuscar), ffmpeg 7+.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-/root/lemo-opuscar}; export LIB; PY="$LIB/.venv/bin/python"; T="$HERE/../tools"
GF=https://raw.githubusercontent.com/google/fonts/main/ofl
for f in OleoScript-Regular OleoScript-Bold; do [ -s "$HERE/fonts/$f.ttf" ] || curl -sfL -o "$HERE/fonts/$f.ttf" $GF/oleoscript/$f.ttf; done
[ -s "$HERE/fonts/AlfaSlabOne-Regular.ttf" ] || curl -sfL -o "$HERE/fonts/AlfaSlabOne-Regular.ttf" $GF/alfaslabone/AlfaSlabOne-Regular.ttf
[ -s "$HERE/fonts/Jost.ttf" ] || curl -sfL -o "$HERE/fonts/Jost.ttf" "$GF/jost/Jost%5Bwght%5D.ttf"
"$PY" "$T/vo_critique.py" "$HERE/vo/take1.mp3" "$HERE/lines.json" "$HERE/vo/take1_critique.json" --offset 0.15 || true
"$PY" "$T/vo_fix.py" "$HERE/vo/take1.mp3" "$HERE/vo/take1_critique.json" "$HERE/vo/take1_edit.wav" --level --trim-tail
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 24 --workers 3 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/eve7-body-clock.mp4" 24 1
"$PY" "$T/vo_critique.py" "$HERE/eve7-body-clock.mp4" "$HERE/lines.json" "$HERE/out/final_critique.json" || true
