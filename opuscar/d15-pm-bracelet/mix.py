"""PM1 Expensive bracelet (Pop Art): print-shop score + stamps -> out/mix.wav. Run: LIB=<library> $LIB/.venv/bin/python mix.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import pop_mix
pop_mix.run(HERE, bpm=112, key=45)
