#!/bin/sh
# Rebuild am7-goal. Needs vo/take1.mp3 (committed), LIB (Lemo-Opuscar, core+voice tiers), ffmpeg 7+.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-/root/lemo-opuscar}; export LIB; PY="$LIB/.venv/bin/python"; T="$HERE/../tools"
AL="linksflow=lynxflow"
"$PY" "$T/vo_critique.py" "$HERE/vo/take1.mp3" "$HERE/lines.json" "$HERE/vo/take1_critique.json" --offset 0.15 --alias "$AL" >/dev/null || true
"$PY" "$T/vo_fix.py" "$HERE/vo/take1.mp3" "$HERE/vo/take1_critique.json" "$HERE/vo/take1_edit.wav" --level --trim-tail
"$PY" "$T/vo_prep.py" "$HERE/vo/take1_edit.wav" "$HERE/vo/take1_critique.json" "$HERE/lines.json" "$HERE/vo/take1_tight.wav" "$HERE/vo" --alias "$AL"
python3 "$T/fix_words.py" "$HERE" am7   # Whisper heard "Not buried" three times; one burst in the audio
sh "$HERE/../kit/render.sh" "$HERE"
