#!/bin/sh
# Rebuild "Light that sees oxygen" (evening lesson 5, Blueprint). Needs vo/take1.mp3, vo/words.json, LIB (Lemo-Opuscar), ffmpeg 7+.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-/root/lemo-opuscar}; export LIB; PY="$LIB/.venv/bin/python"; T="$HERE/../tools"
GF=https://raw.githubusercontent.com/google/fonts/main/ofl
[ -s "$HERE/fonts/ArchitectsDaughter-Regular.ttf" ] || curl -sfL -o "$HERE/fonts/ArchitectsDaughter-Regular.ttf" $GF/architectsdaughter/ArchitectsDaughter-Regular.ttf
for f in B612-Regular B612-Bold; do [ -s "$HERE/fonts/$f.ttf" ] || curl -sfL -o "$HERE/fonts/$f.ttf" $GF/b612/$f.ttf; done
AL="spo2=s p o 2,sp02=s p o 2,spo 2=s p o 2"
"$PY" "$T/vo_critique.py" "$HERE/vo/take1.mp3" "$HERE/lines.json" "$HERE/vo/take1_critique.json" --offset 0.15 --alias "$AL" || true
"$PY" "$T/vo_fix.py" "$HERE/vo/take1.mp3" "$HERE/vo/take1_critique.json" "$HERE/vo/take1_lvl.wav" --level --trim-tail
ffmpeg -v error -y -i "$HERE/vo/take1_lvl.wav" -af atempo=1.05 "$HERE/vo/take1_edit.wav"
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 24 --workers 3 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/eve5-pulse-ox.mp4" 24 0
"$PY" "$T/vo_critique.py" "$HERE/eve5-pulse-ox.mp4" "$HERE/lines.json" "$HERE/out/final_critique.json" --alias "$AL" || true
