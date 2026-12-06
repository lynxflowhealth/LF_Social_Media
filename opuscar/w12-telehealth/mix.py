"""W12 Medicare telehealth isn't ending (Swiss Motion Graphics): minimal score + foley from events.json -> out/mix.wav."""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import swiss_mix
swiss_mix.run(HERE, bpm=118, key=40)
