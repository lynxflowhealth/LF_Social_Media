"""W11 Carryover or grace period (Game Show): 120 bpm candy grid -> out/mix.wav."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import score_mix
score_mix.run(HERE, bed="show", bpm=120, key=48)
