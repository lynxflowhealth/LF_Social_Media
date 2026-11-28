#!/bin/sh
# Rebuild "What your blood pressure numbers mean" (evening lesson 1, Chalkboard). Needs vo/take1.mp3 (committed), LIB (Lemo-Opuscar, core+voice tiers), ffmpeg 7+.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-/root/lemo-opuscar}; export LIB; PY="$LIB/.venv/bin/python"; T="$HERE/../tools"
AL="linksflow=lynxflow,links flow=lynxflow,120=one twenty,80=eighty"
EMS=https://gitlab.com/oskay/svg-fonts/-/raw/master/fonts/EMS
for f in EMSDelight EMSCasualHand; do [ -s "$HERE/fonts/$f.svg" ] || curl -sfL -o "$HERE/fonts/$f.svg" "$EMS/$f.svg"; done
[ -s "$HERE/fonts/PatrickHand-Regular.ttf" ] || curl -sfL -o "$HERE/fonts/PatrickHand-Regular.ttf" https://raw.githubusercontent.com/google/fonts/main/ofl/patrickhand/PatrickHand-Regular.ttf
"$PY" "$T/vo_critique.py" "$HERE/vo/take1.mp3" "$HERE/lines.json" "$HERE/vo/take1_critique.json" --offset 0.15 --alias "$AL" || true
"$PY" "$T/vo_fix.py" "$HERE/vo/take1.mp3" "$HERE/vo/take1_critique.json" "$HERE/vo/take1_edit.wav" --level --slow l1=0.92 --slow l2=0.92 --slow l4=0.84 --slow l7=0.94 --slow l9=0.92 --trim-tail
"$PY" "$T/vo_critique.py" "$HERE/vo/take1_edit.wav" "$HERE/lines.json" "$HERE/vo/take1_edit_critique.json" --offset 0.15 --alias "$AL"
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers 3 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/eve1-bp-numbers.mp4" 30 1
"$PY" "$T/vo_critique.py" "$HERE/eve1-bp-numbers.mp4" "$HERE/lines.json" "$HERE/out/final_critique.json" --alias "$AL" || true
