#!/bin/sh
# One command: screentone → voice → speech check → events → score/foley/mix → picture → master → poster.
# Needs gen/*.png (Higgsfield drawings, see prompts/JOBS.md). LIB = the Lemo-Opuscar library (core + voice tiers).
# FFMPEG_DIR = a folder with ffmpeg 7+ (mux.sh refuses older versions).
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/root/lemo-opuscar}; export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
[ -n "$FFMPEG_DIR" ] && export PATH="$FFMPEG_DIR:$PATH"
PY="$LIB/.venv/bin/python"; SIZE=1080x1920
[ -s "$HERE/gen/box.png" ] || { echo "gen/ drawings missing: download them (prompts/JOBS.md)"; exit 1; }
mkdir -p "$HERE/out"
[ -n "$SKIP_PREP" ] || sh "$HERE/tools/prep_all.sh"
cd "$LIB"
[ -s "$HERE/voices/dur.json" ] || "$PY" core/tts/tts.py "$HERE/lines.json" "$HERE/voices"          # Kokoro, am_michael, speed 1.2
"$PY" core/tts/asr_check.py "$HERE/lines.json" "$HERE/voices"                                     # writes voices/words.json for the captions
node core/render/events.mjs "$HERE" --size $SIZE
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 24 --workers 3 --size $SIZE --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/fri-missed-doses.mp4" 24 1
node core/render/still.mjs "$HERE" 19.9 --size $SIZE --out "$HERE/out/poster" --prefix p_ && cp "$HERE/out/poster/p_19.9.jpg" "$HERE/poster.jpg"
