"""W4 Your safety in the hospital (Halftone Dossier): synth pop-print score + stamps -> out/mix.wav."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import score_mix
score_mix.run(HERE, bed="print", bpm=116, key=45)
