"""sheet_mix.py: score + foley for the Spreadsheet films (office pop: kit, electric bass, piano stabs, marimba).
Reads events.json from the film: key, enter, clear, paint, ratchet, pop, ding, hop, card, whoosh, drop (music cut), back.
Usage (from a project's mix.py): import sheet_mix; sheet_mix.run(HERE, bpm=112, root=48)
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
import numpy as np
from mixkit import *  # noqa


def run(here, bpm=112, root=48, over=17.0):
    EV, DUR, N = load(here)
    rng = np.random.default_rng(7)
    mus, fx = buf(N), buf(N)
    drops = [(e['t'], e['d']) for e in EV if e['type'] == 'drop']
    thick = min([e['t'] for e in EV if e['type'] == 'back'] or [DUR])
    END = DUR - 1.9
    PROG = [[0, 4, 7, 11], [9, 12, 16, 19], [5, 9, 12, 16], [7, 11, 14, 17]]   # Imaj7 vi IV V
    s16 = 60 / bpm / 4
    def pat(m, t, k):
        if any(a <= t < a + d for a, d in drops): return
        bar = k // 16; st = k % 16; ch = [root + x for x in PROG[bar % 4]]
        full = t >= thick
        if st in (0, 8) or (full and st in (4, 12)): add(m, kick(), t, 0.5)
        if st in (4, 12): add(m, snare(), t, 0.22, 0.1)
        if st % 2 == 0: add(m, hat(), t, 0.10 if st % 4 else 0.06, 0.35)
        if full and st % 2 == 1: add(m, hat(0.03), t, 0.05, 0.35)
        if st in (0, 6, 10) : add(m, ebass(ch[0] - 12, 0.35), t, 0.45)
        if st in (2, 10): [add(m, piano(n + 12, 0.5), t, 0.07, -0.3 + 0.2 * q) for q, n in enumerate(ch)]
        if full or st % 4 == 0: add(m, marimba(ch[(st // 2) % 4] + 24, 0.4), t, 0.08 if full else 0.1, 0.3)
    grid(mus, END, bpm, pat)
    for j, n in enumerate([0, 4, 7, 12, 16]): add(mus, glock(root + 24 + n, 2.0), END + 0.05 * j, 0.16, -0.3 + 0.15 * j)
    for e in EV:
        t = e['t']; ty = e['type']
        if ty == 'key': add(fx, click(), t, 0.25 + 0.1 * rng.random(), rng.uniform(-0.3, 0.3))
        elif ty == 'enter': add(fx, click(), t, 0.5); add(fx, thump(), t, 0.6)
        elif ty == 'clear': add(fx, blip(84 - int(24 * e.get('n', 0) / 120)), t, 0.10, rng.uniform(-0.5, 0.5))
        elif ty == 'paint': add(fx, blip(72 + int(24 * e.get('n', 0))), t, 0.10, rng.uniform(-0.5, 0.5))
        elif ty == 'ratchet': add(fx, tick(), t, 0.5, 0.2)
        elif ty == 'pop': add(fx, bloop(79), t, 0.3)
        elif ty == 'ding': add(fx, ding(91), t, 0.3, 0.2)
        elif ty == 'hop': add(fx, tick(), t, 0.5); add(fx, blip(86), t, 0.15)
        elif ty == 'card': add(fx, stamp(), t, 0.5)
        elif ty == 'whoosh': add(fx, whoosh(0.45, 0.05), t, 0.35)
    finish(here, mus, fx, N, over=over)
