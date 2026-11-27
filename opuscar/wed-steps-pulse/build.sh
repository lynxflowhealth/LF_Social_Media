#!/bin/sh
# One command: voice → (speech check) → events → score/foley/mix → picture → master → subtitles → poster.
# LIB = the Lemo-Opuscar library (core, voice and music tiers installed). FFMPEG_DIR = a folder with ffmpeg 7+ first on PATH.
set -e
HERE=$(cd "$(dirname "$0")" && pwd)
LIB=${LIB:-/root/lemo-opuscar}; export LIB
[ -f "$LIB/core/render/video.mjs" ] || { echo "set LIB to the library folder"; exit 1; }
[ -n "$FFMPEG_DIR" ] && export PATH="$FFMPEG_DIR:$PATH"
PY="$LIB/.venv/bin/python"; SIZE=1080x1920
mkdir -p "$HERE/out"
sh "$HERE/tools/fonts.sh"
cd "$LIB"
[ -s "$HERE/voices/dur.json" ] || "$PY" core/tts/tts.py "$HERE/lines.json" "$HERE/voices"                 # Kokoro, af_heart
if [ -z "$SKIP_ASR" ]; then "$PY" core/tts/asr_check.py "$HERE/lines.json" "$HERE/voices" && "$PY" "$HERE/tools/words.py"; fi
node core/render/events.mjs "$HERE" --size $SIZE
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 24 --workers 3 --size $SIZE --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/wed-steps-pulse.mp4" 24 0
node -e "const fs=require('fs');" >/dev/null
node core/render/still.mjs "$HERE" 19.6 --size $SIZE --q nosub=1 --out "$HERE/out/poster" --prefix p_ && cp "$HERE/out/poster/p_19.6.jpg" "$HERE/poster.jpg"
