"""W9 WISeR prior authorization (News Package): timpani + driving 16ths -> out/mix.wav."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import score_mix
score_mix.run(HERE, bed="news", bpm=124, key=43)
