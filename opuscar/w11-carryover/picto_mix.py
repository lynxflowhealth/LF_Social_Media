"""picto_mix.py: beat-locked broadcast score + pops for the Pictogram Motion films (from adv6-pictogram/mix.py).
A soft kick and shaker, pizzicato bass and marimba over a four-chord loop, a whoosh + snap on every grid transition,
a bubbly pluck per pop, a wood tick per tick, a bell chord on the end. Usage: import picto_mix; picto_mix.run(HERE, bpm=120, key=41)
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
import numpy as np
from mixkit import *  # noqa


def run(here, bpm=120, key=41, over=17.0, minor=False):
    EV, DUR, N = load(here)
    rng = np.random.default_rng(6)
    mus, fx = buf(N), buf(N)
    CH = [[0, 12, 16, 19], [-3, 9, 12, 16], [5, 12, 17, 21], [7, 14, 19, 23]] if not minor else [[0, 12, 15, 19], [-4, 8, 12, 15], [3, 10, 15, 19], [-2, 10, 14, 17]]
    B = 60 / bpm; k = 0; t = 0.0; END = DUR - 1.7
    while t < END:
        ch = [key + x for x in CH[(k // 8) % 4]]
        if k % 2 == 0: add(mus, kick(), t, 0.55, 0)
        add(mus, shaker(), t + B / 2, 0.12, 0.3 if k % 2 else -0.3)
        if k % 4 == 0: add(mus, pizz(ch[0] - 12), t, 0.5, -0.05)
        if k % 2 == 1: add(mus, pizz(ch[1] - 12, 0.4), t, 0.25, -0.05)
        add(mus, marimba(ch[1 + k % 3] + 12, 0.6), t + (B / 2 if k % 4 == 3 else 0), 0.12, 0.25)
        t += B; k += 1
    for j, m in enumerate([0, 4, 7, 12, 16]): add(mus, glock(key + 24 + m, 2.4), END + 0.04 * j, 0.14, -0.3 + 0.15 * j)
    for e in EV:
        t = e['t']; ty = e['type']
        if ty == 'cut': add(fx, whoosh(0.4, 0.05), t - 0.18, 0.6); add(fx, bp(noise(0.06), 1500, 6000) * np.exp(-t_(0.06) / 0.012), t, 0.5, 0)
        elif ty == 'pop': add(fx, bloop(76 + rng.integers(0, 8)), t, 0.1 if e.get('soft') else 0.22, rng.uniform(-0.4, 0.4))
        elif ty == 'tick': add(fx, tick(), t, 0.45, 0.2); add(fx, marimba(key + 43, 0.3), t, 0.27, 0.2)
        elif ty == 'title': add(fx, lp(noise(0.12), 900) * np.exp(-t_(0.12) / 0.03), t, 0.35, 0)
        elif ty == 'write': d = e.get('d', 0.8); tt = t_(d); add(fx, bp(noise(d), 2500, 7000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 7 * tt))) * 0.25, t, 0.5, -0.2)
        elif ty == 'logo': add(fx, glock(key + 36, 1.2), t, 0.18)
    finish(here, mus, fx, N, over=over)
