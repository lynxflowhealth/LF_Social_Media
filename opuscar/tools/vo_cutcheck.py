#!/usr/bin/env python3
"""vo_cutcheck.py: prove that tightening a take removed only silence.

Compares the audible speech (10 ms frames above -45 dB re peak) in the take before cutting (take1_edit.wav) and
after (take1_tight.wav). If any word's end was chopped, the tight take has less audible speech. Exit 1 if more
than 30 ms of speech is missing. (Dec 2026: cutting pauses from the aligner's line ends chopped final words.)
usage: vo_cutcheck.py PROJECT_DIR
"""
import sys, os
import numpy as np, soundfile as sf


def loud_s(path):
    x, sr = sf.read(path, always_2d=True); m = x.mean(1); FR = int(0.01 * sr); nf = len(m) // FR
    r = np.sqrt(np.mean(m[:nf * FR].reshape(nf, FR) ** 2, 1)); thr = np.abs(m).max() * 10 ** (-45 / 20)
    return (r > thr).sum() * 0.01, len(m) / sr


P = sys.argv[1]
a, da = loud_s(os.path.join(P, 'vo', 'take1_edit.wav')); b, db = loud_s(os.path.join(P, 'vo', 'take1_tight.wav'))
lost = a - b
print(f'{os.path.basename(P.rstrip("/"))}: speech {a:.2f} s -> {b:.2f} s (lost {lost * 1000:.0f} ms); length {da:.2f} -> {db:.2f} s', 'OK' if lost <= 0.03 else 'WORDS CUT')
sys.exit(0 if lost <= 0.03 else 1)
