"""W3 Your health insurance deadline is 7 days away (Swiss Motion Graphics): minimal score + foley from events.json -> out/mix.wav."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import swiss_mix
swiss_mix.run(HERE, bpm=118, key=45)
