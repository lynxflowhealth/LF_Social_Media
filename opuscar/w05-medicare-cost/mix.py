"""W5 Medicare just got more expensive (Dark Keynote): phasing mono arps + sub -> out/mix.wav."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import score_mix
score_mix.run(HERE, bed="keynote", bpm=112, key=45)
