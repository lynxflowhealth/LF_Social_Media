"""W6 FSA money you did not know you could spend (Circuit Board): minimal score + foley -> out/mix.wav."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import swiss_mix
swiss_mix.run(HERE, bpm=122, key=43)
