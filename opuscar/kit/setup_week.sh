#!/bin/sh
# setup_week.sh <project> stick|pop "<title>": index.html + mix.py for a week-of-15-Dec film
P=$1; K=$(cd "$(dirname "$0")" && pwd)
sed "s|TITLE|$3|" "$K/$2.html" > "$P/index.html"
M=stick_mix; A="bpm=100, key=50"; [ "$2" = pop ] && M=pop_mix && A="bpm=112, key=45"
printf '"""%s: score + foley -> out/mix.wav. Run: LIB=<library> $LIB/.venv/bin/python mix.py"""\nimport os, sys\nHERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)\nimport %s\n%s.run(HERE, %s)\n' "$3" $M $M "$A" > "$P/mix.py"
