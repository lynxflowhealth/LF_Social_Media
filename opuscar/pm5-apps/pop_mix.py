"""pop_mix.py: punchy print-shop score for the Pop Art provocation series (week of 15 Dec 2026).
A tight kick/snare backbeat, a bouncy electric bass and organ-ish stabs; press stamps, a flip, a zoom riser,
a cash-register-ish bell on the tag, a big hit on the CTA. Usage: import pop_mix; pop_mix.run(HERE, bpm=112, key=45)
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
import numpy as np
from mixkit import *  # noqa


def run(here, bpm=112, key=45, over=17.0):
    EV, DUR, N = load(here)
    rng = np.random.default_rng(5)
    mus, fx = buf(N), buf(N)
    PROG = [0, 0, 5, 7]
    B = 60 / bpm; k = 0; t = 0.0; END = DUR - 1.8
    while t < END:
        r = key + PROG[(k // 4) % 4]
        if k % 2 == 0: add(mus, kick(), t, 0.6, 0)
        else: add(mus, snare(), t, 0.32, 0.05)
        add(mus, hat(), t + B / 2, 0.10, 0.3)
        add(mus, ebass(r - 12 + (7 if k % 4 == 3 else 0)), t, 0.5, -0.05)
        if k % 2 == 1: add(mus, piano(r + 12 + 4, 0.25) + piano(r + 12 + 7, 0.25), t + B / 2, 0.10, 0.25)
        t += B; k += 1
    add(mus, kick(), END, 0.6); add(mus, pad([key, key + 4, key + 7, key + 12], 1.8), END, 0.2)
    for e in EV:
        t = e['t']; ty = e['type']
        if ty == 'cut': add(fx, bp(noise(0.06), 1500, 6000) * np.exp(-t_(0.06) / 0.012), t, 0.45, 0)
        elif ty == 'stamp': v = e.get('v', 1); add(fx, stamp(), t, 0.55 * v, e.get('pan', 0)); add(fx, lp(noise(0.08), 2500) * np.exp(-t_(0.08) / 0.02), t, 0.25 * v, e.get('pan', 0))
        elif ty == 'flip': add(fx, whoosh(0.3, 0.02), t - 0.12, 0.4); add(fx, glock(key + 31, 1.0), t, 0.2)
        elif ty == 'zoom': add(fx, riser(e.get('d', 1.5)), t, 0.25, 0)
        elif ty == 'swing':
            for i, m in enumerate([0, 7, 12]): add(fx, glock(key + 36 + m, 1.0), t + 0.25 + 0.05 * i, 0.16, 0.3)
        elif ty == 'hit': add(fx, kick(), t, 0.7); add(fx, snare(), t, 0.4); add(fx, pad([key + 12, key + 16, key + 19], 0.9), t, 0.14)
        elif ty == 'slide': add(fx, whoosh(0.45, 0.04), t - 0.1, 0.4, -0.2)
        elif ty == 'draw': d = e.get('d', 0.7); add(fx, bp(noise(d), 2500, 7000) * 0.3, t, 0.35, 0.2)
        elif ty == 'logo': add(fx, glock(key + 40, 1.6), t, 0.16)
    # hush: true silence in the music for a held beat (fade out 80 ms, back in 120 ms)
    for e in EV:
        if e['type'] == 'hush':
            a0, a1 = int(e['t'] * SR), int((e['t'] + e.get('d', 1.0)) * SR); f0, f1 = int(0.08 * SR), int(0.12 * SR)
            gate = np.ones(N); gate[max(0, a0 - f0):a0] = np.linspace(1, 0, a0 - max(0, a0 - f0)); gate[a0:a1] = 0; gate[a1:a1 + f1] = np.linspace(0, 1, len(gate[a1:a1 + f1]))
            mus *= gate[:, None] if mus.ndim == 2 else gate
    finish(here, mus, fx, N, over=over)
