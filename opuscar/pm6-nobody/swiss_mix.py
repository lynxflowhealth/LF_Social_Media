"""swiss_mix.py: a precise minimal score for the Swiss Motion Graphics films. Muted kick on the one, closed-hat 16ths, a
felt-piano ostinato on a two-chord loop, a sub pulse; foley: a dry click per cut, a short paper slice per knife, a tick per
tick, a low thump + piano dyad per hit, a filtered whoosh, a single glock on the logo. Usage: swiss_mix.run(HERE, bpm=118, key=45)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
import numpy as np
from mixkit import *  # noqa


def run(here, bpm=118, key=45, over=17.0):
    EV, DUR, N = load(here)
    mus, fx = buf(N), buf(N)
    CH = [[0, 7, 12, 15], [-4, 3, 8, 12]]
    B = 60 / bpm; k = 0; t = 0.0; END = DUR - 1.6
    while t < END:
        ch = [key + x for x in CH[(k // 8) % 2]]
        if k % 4 == 0: add(mus, kick(), t, 0.42, 0); add(mus, ebass(ch[0] - 12, 0.5), t, 0.3, 0)
        if k % 4 == 2: add(mus, ebass(ch[0] - 12, 0.3), t + B / 2, 0.2, 0)
        for q in range(4): add(mus, hat(0.03), t + q * B / 4, 0.05 if q % 2 else 0.08, 0.35)
        add(mus, piano(ch[1 + (k % 3)] + 12, 0.7), t, 0.1, -0.25)
        if k % 2 == 1: add(mus, piano(ch[3] + 12, 0.5), t + B / 2, 0.06, 0.25)
        t += B; k += 1
    for j, m in enumerate([0, 7, 12, 19]): add(mus, piano(key + 12 + m, 2.4), END + 0.05 * j, 0.16, -0.2 + 0.13 * j)
    for e in EV:
        t = e['t']; ty = e['type']
        if ty == 'cut': add(fx, click(), t, 0.7, 0); add(fx, thump(), t, 0.25, 0)
        elif ty == 'knife': tt = t_(0.14); add(fx, bp(noise(0.14), 3000, 11000) * np.exp(-tt / 0.03) * (tt / 0.14 + 0.2), t, 0.45, 0.15)
        elif ty == 'tick': add(fx, tick(), t, 0.5, 0.2); add(fx, blip(key + 36), t, 0.12, 0.2)
        elif ty == 'hit': add(fx, thump(), t, 0.5, 0); add(fx, piano(key + 24, 0.9), t, 0.18, 0); add(fx, piano(key + 31, 0.9), t, 0.12, 0)
        elif ty == 'whoosh': add(fx, whoosh(0.5, 0.05), t - 0.1, 0.4)
        elif ty == 'logo': add(fx, glock(key + 36, 1.4), t, 0.16)
    finish(here, mus, fx, N, over=over)
