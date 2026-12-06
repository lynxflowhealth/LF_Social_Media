#!/bin/sh
# Rebuild W14 "Now it's your turn" (Sunday reset) (Pictogram Motion). Needs vo/take1.mp3 (committed), LIB (Lemo-Opuscar, core+voice tiers), ffmpeg 7+.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-/root/lemo-opuscar}; export LIB; PY="$LIB/.venv/bin/python"; T="$HERE/../tools"; N=$(basename "$HERE")
AL="linksflow=lynxflow"
"$PY" "$T/vo_critique.py" "$HERE/vo/take1.mp3" "$HERE/lines.json" "$HERE/vo/take1_critique.json" --offset 0.15 --alias "$AL" >/dev/null || true
"$PY" "$T/vo_fix.py" "$HERE/vo/take1.mp3" "$HERE/vo/take1_critique.json" "$HERE/vo/take1_edit.wav" --level --trim-tail
"$PY" "$T/vo_prep.py" "$HERE/vo/take1_edit.wav" "$HERE/vo/take1_critique.json" "$HERE/lines.json" "$HERE/vo/take1_tight.wav" "$HERE/vo" --alias "$AL"
sh "$HERE/../kit/prep.sh" "$HERE"
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers 3 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/$N.mp4" 30 0
"$PY" "$T/vo_critique.py" "$HERE/$N.mp4" "$HERE/lines.json" "$HERE/out/final_critique.json" --alias "$AL" || true
