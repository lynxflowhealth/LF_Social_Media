"""PM4 Nobody had the dots: score + foley -> out/mix.wav. Run: LIB=<library> $LIB/.venv/bin/python mix.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import pop_mix
pop_mix.run(HERE, bpm=112, key=45)
