#!/bin/sh
# render.sh <project>: prep, events, mix, render, mux, final checks (no voice steps; run build.sh for a full rebuild).
set -e
HERE=$(cd "$1" && pwd); LIB=${LIB:-/root/lemo-opuscar}; export LIB; PY="$LIB/.venv/bin/python"; N=$(basename "$HERE")
sh "$(dirname "$0")/prep.sh" "$HERE"
if [ -f "$HERE/vo/take1_edit.wav" ] && [ -f "$HERE/vo/take1_tight.wav" ]; then "$PY" "$(dirname "$0")/../tools/vo_cutcheck.py" "$HERE" || { echo "render.sh: speech was cut when tightening the take, stopping" >&2; exit 1; }; fi
cd "$LIB"
EVO=$(node core/render/events.mjs "$HERE" --size 1080x1920 2>&1 || true); echo "$EVO" | tail -1; if echo "$EVO" | grep -q pageerror; then echo "render.sh: film error, stopping: $(echo "$EVO" | grep pageerror | head -1)" >&2; exit 1; fi
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers 3 --size 1080x1920 --out "$HERE/out/video.mp4" | tail -1
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/$N.mp4" 30 0 | grep -E "Integrated|Peak" | head -2
"$PY" "$HERE/../tools/vo_critique.py" "$HERE/$N.mp4" "$HERE/lines.json" "$HERE/out/final_critique.json" 2>/dev/null | grep -E "^take|flags"
echo "black frames: $(ffmpeg -i "$HERE/$N.mp4" -vf blackdetect=d=0.1 -an -f null - 2>&1 | grep -c black_start)"
