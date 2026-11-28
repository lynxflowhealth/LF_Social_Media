#!/bin/sh
# Rebuild "What heart rate really tells you" (evening lesson 3, Oscilloscope Math). Needs vo/take1.mp3, LIB (Lemo-Opuscar), ffmpeg 7+.
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-/root/lemo-opuscar}; export LIB; PY="$LIB/.venv/bin/python"; T="$HERE/../tools"
GF=https://raw.githubusercontent.com/google/fonts/main/ofl
[ -s "$HERE/fonts/JetBrainsMono.ttf" ] || curl -sfL -o "$HERE/fonts/JetBrainsMono.ttf" "$GF/jetbrainsmono/JetBrainsMono%5Bwght%5D.ttf"
[ -s "$HERE/fonts/STIXTwoText.ttf" ] || curl -sfL -o "$HERE/fonts/STIXTwoText.ttf" "$GF/stixtwotext/STIXTwoText%5Bwght%5D.ttf"
[ -s "$HERE/fonts/STIXTwoText-Italic.ttf" ] || curl -sfL -o "$HERE/fonts/STIXTwoText-Italic.ttf" "$GF/stixtwotext/STIXTwoText-Italic%5Bwght%5D.ttf"
AL="linksflow=lynxflow,60=sixty,100=one hundred,taking=taken"
"$PY" "$T/vo_critique.py" "$HERE/vo/take1.mp3" "$HERE/lines.json" "$HERE/vo/take1_critique.json" --offset 0.15 --alias "$AL" || true
"$PY" "$T/vo_fix.py" "$HERE/vo/take1.mp3" "$HERE/vo/take1_critique.json" "$HERE/vo/take1_edit.wav" --level --slow l7=0.85 --trim-tail
cd "$LIB"
node core/render/events.mjs "$HERE" --size 1080x1920
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers 3 --size 1080x1920 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/eve3-heart-rate.mp4" 30 1
"$PY" "$T/vo_critique.py" "$HERE/eve3-heart-rate.mp4" "$HERE/lines.json" "$HERE/out/final_critique.json" --alias "$AL" || true
