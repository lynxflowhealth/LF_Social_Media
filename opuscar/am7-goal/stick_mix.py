"""stick_mix.py: light pitched score for the Stick-figure Explainer story series (week of 15 Dec 2026).
Pizzicato bass + soft marimba broken chords (I-vi-IV-V), kalimba-like plucks on pops, a glock run when data travels,
a low soft hit on cuts, a harp-ish strum on lifts, a closing chord. Usage: import stick_mix; stick_mix.run(HERE, bpm=100, key=50)
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
import numpy as np
from mixkit import *  # noqa


def kal(m, d=0.9):
    tt = t_(d); f = hz(m)
    return env(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.35) + 0.25 * np.sin(2 * np.pi * f * 5.4 * tt) * np.exp(-tt / 0.03), 0.001)


def run(here, bpm=100, key=50, over=17.0):
    EV, DUR, N = load(here)
    rng = np.random.default_rng(3)
    mus, fx = buf(N), buf(N)
    CH = [[0, 12, 16, 19], [-3, 9, 12, 16], [-7, 9, 12, 17], [-5, 11, 14, 19]]
    B = 60 / bpm; k = 0; t = 0.0; END = DUR - 1.9
    while t < END:
        ch = [key + x for x in CH[(k // 4) % 4]]
        if k % 2 == 0: add(mus, pizz(ch[0] - 12), t, 0.42, -0.05)
        add(mus, marimba(ch[1 + k % 3], 0.7), t + (B / 2 if k % 2 else 0), 0.10, 0.25 if k % 2 else -0.2)
        if k % 4 == 3: add(mus, kal(ch[3] + 12, 0.6), t + B / 2, 0.05, 0.3)
        t += B; k += 1
    # closing chord: soft pad + glock spread
    add(mus, pad([key, key + 7, key + 12, key + 16], 2.2), END, 0.18)
    for j, m in enumerate([0, 7, 12, 16, 19]): add(mus, glock(key + 24 + m, 2.0), END + 0.05 * j, 0.10, -0.3 + 0.15 * j)
    for e in EV:
        t = e['t']; ty = e['type']
        if ty == 'cut': add(fx, lp(noise(0.25), 500) * np.exp(-t_(0.25) / 0.05), t, 0.35, 0); add(fx, thump(), t, 0.25)
        elif ty == 'pop': add(fx, kal(key + 26 + int(rng.integers(0, 3)) * 2, 0.5), t, 0.22, rng.uniform(-0.3, 0.3))
        elif ty == 'q': add(fx, marimba(key + 19, 0.5), t, 0.24, 0.1); add(fx, marimba(key + 16, 0.6), t + 0.14, 0.22, 0.1)
        elif ty == 'toss': add(fx, whoosh(0.45, 0.04), t, 0.35, -0.2)
        elif ty == 'clasp': add(fx, tick(), t, 0.5, 0); add(fx, glock(key + 31, 1.0), t + 0.02, 0.16, 0)
        elif ty == 'run':
            d = e.get('d', 1.0); add(fx, (lambda z: z * np.linspace(0.2, 1, len(z)))(bp(noise(d), 1500, 6000)) * 0.35, t, 0.4, -0.3)
            for i, m in enumerate([0, 4, 7, 12]): add(fx, glock(key + 24 + m, 0.8), t + i * d / 4, 0.12, -0.4 + 0.2 * i)
        elif ty == 'ding': add(fx, glock(key + 36, 1.3), t, 0.2, 0.2)
        elif ty == 'lift':
            for i, m in enumerate([0, 4, 7, 12, 16, 19]): add(fx, pizz(key + 12 + m, 0.8), t + 0.035 * i, 0.16, -0.3 + 0.12 * i)
        elif ty == 'chord': add(fx, pad([key + 12, key + 16, key + 19], 1.4), t, 0.10)
        elif ty == 'logo': add(fx, glock(key + 38, 1.6), t, 0.15)
    finish(here, mus, fx, N, over=over)
