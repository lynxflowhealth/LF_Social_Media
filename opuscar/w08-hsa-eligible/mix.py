"""W8 More people can open an HSA (Iso Infographic): glock + pizz ostinato, accumulating shakers -> out/mix.wav."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import score_mix
score_mix.run(HERE, bed="iso", bpm=118, key=48)
