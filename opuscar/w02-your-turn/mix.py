"""W2 You take care of everyone else (Pictogram Motion): broadcast score + pops -> out/mix.wav. Run: LIB=<library> $LIB/.venv/bin/python mix.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import picto_mix
picto_mix.run(HERE, bpm=116, key=43)
