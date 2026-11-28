#!/bin/sh
# Rebuild: voice fix → critique → events → mix → picture → master. Needs vo/take1.mp3 (committed), LIB (Lemo-Opuscar, core+voice tiers), ffmpeg 7+.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-/root/lemo-opuscar}; export LIB; PY="$LIB/.venv/bin/python"; T="$HERE/../tools"
G=https://raw.githubusercontent.com/google/fonts/main/ofl
[ -s "$HERE/fonts/Kalam-Bold.ttf" ] || curl -sfL -o "$HERE/fonts/Kalam-Bold.ttf" $G/kalam/Kalam-Bold.ttf
[ -s "$HERE/fonts/PatrickHand-Regular.ttf" ] || curl -sfL -o "$HERE/fonts/PatrickHand-Regular.ttf" $G/patrickhand/PatrickHand-Regular.ttf
"$PY" "$T/vo_critique.py" "$HERE/vo/take1.mp3" "$HERE/lines.json" "$HERE/vo/take1_critique.json" --offset 0.15 || true
"$PY" "$T/vo_fix.py" "$HERE/vo/take1.mp3" "$HERE/vo/take1_critique.json" "$HERE/vo/take1_edit.wav" --level --slow l1=0.88 --trim-tail
"$PY" "$T/vo_critique.py" "$HERE/vo/take1_edit.wav" "$HERE/lines.json" "$HERE/vo/take1_edit_critique.json" --offset 0.15
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 24 --workers 3 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/sat-devices-quiz.mp4" 24 0
"$PY" "$T/vo_critique.py" "$HERE/sat-devices-quiz.mp4" "$HERE/lines.json" "$HERE/out/final_critique.json" || true
