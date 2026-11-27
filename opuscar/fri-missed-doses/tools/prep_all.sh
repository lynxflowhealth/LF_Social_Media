#!/bin/sh
# Generated drawings (gen/) → printed screentone sheets (img/), each scaled to its display size first so the dot period is stable.
HERE=$(cd "$(dirname "$0")/.." && pwd); PY=${PY:-"$LIB/.venv/bin/python"}
p() { "$PY" "$HERE/tools/prep.py" "$HERE/gen/$1.png" "$@"; }
cd "$HERE"
"$PY" tools/prep.py gen/couch.png    couch   --width 1750 --cell 7
"$PY" tools/prep.py gen/box.png      box     --width 1700 --cell 7
"$PY" tools/prep.py gen/morning2.png morning --width 1100 --cell 7
"$PY" tools/prep.py gen/eyes.png     eyes    --crop 0,255,2752,1295 --width 1250 --cell 8
"$PY" tools/prep.py gen/phone.png    phone   --key --width 900 --cell 7
"$PY" tools/prep.py gen/dinner2.png  dinner  --width 1100 --cell 7
"$PY" tools/prep.py gen/call.png     call    --width 1050 --cell 7
"$PY" tools/prep.py gen/char_ref.png hero    --key --width 900 --cell 7
