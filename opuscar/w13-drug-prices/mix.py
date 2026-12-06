"""W13 Fifteen drugs get cheaper (Spreadsheet Film): office-pop score + sheet foley from events.json -> out/mix.wav.
Run: LIB=<library> $LIB/.venv/bin/python mix.py"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, HERE)
import sheet_mix
sheet_mix.run(HERE, bpm=108, root=45)
