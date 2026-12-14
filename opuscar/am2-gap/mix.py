"""AM2 Four days out of 365: score + foley -> out/mix.wav. Run: LIB=<library> $LIB/.venv/bin/python mix.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import stick_mix
stick_mix.run(HERE, bpm=100, key=50)
