"""score_mix.py: one score + foley module for the experimental week-of-7-Dec styles. run(here, bed, bpm, key)
beds: 'print'   (Halftone Dossier: synth pop-print, kick/snare/clap, square-ish 8th bass, marimba pluck, silence before stamps)
      'keynote' (Dark Keynote: phasing mono arps a 16th apart, sub pulse, subtraction toward the number)
      'iso'     (Iso Infographic: glock + pizz ostinato, accumulating shakers)
      'news'    (News Package: timpani hits, driving 16th synth, string-pad stabs)
      'show'    (Game Show: fast kick/clap/hat grid, bouncy bass, marimba melody)
events: cut, wipe, knife, tick, pop, hit, stamp, ding, buzz, flap, whoosh, shutter, timp, logo, hush(d)"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'tools'))
import numpy as np
from mixkit import *  # noqa


def sq(m, d=0.25): tt = t_(d); f = hz(m); return env(lp(np.sign(np.sin(2 * np.pi * f * tt)) * 0.6, 1800) * np.exp(-tt / 0.12))
def clap(): tt = t_(0.18); return sum(bp(noise(0.18), 900, 5000) * np.exp(-np.maximum(tt - k * 0.012, 0) / 0.03) * (tt >= k * 0.012) for k in range(3)) * 0.6
def timp(m=40): tt = t_(1.2); f = hz(m) * (1 + 0.08 * np.exp(-tt / 0.05)); return env(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.45) + 0.3 * lp(noise(1.2), 400) * np.exp(-tt / 0.08), 0.002)


def run(here, bed='print', bpm=120, key=45, over=17.0):
    EV, DUR, N = load(here)
    mus, fx = buf(N), buf(N); rng = np.random.default_rng(7)
    B = 60 / bpm; END = DUR - 1.6
    hush = [(e['t'] - e.get('d', 0.5), e['t']) for e in EV if e['type'] in ('stamp', 'hush')]
    quiet = lambda t: any(a <= t < b for a, b in hush)
    CH = [[0, 7, 12, 16], [-3, 4, 9, 12], [5, 9, 12, 17], [7, 11, 14, 19]]
    k = 0; t = 0.0
    while t < END:
        ch = [key + x for x in CH[(k // 8) % 4]]
        if not quiet(t):
            if bed == 'print':
                if k % 2 == 0: add(mus, kick(), t, 0.5, 0)
                if k % 4 == 2: add(mus, clap(), t, 0.25, 0.1)
                add(mus, hat(), t + B / 2, 0.06, 0.3)
                add(mus, sq(ch[0] - 12, 0.2), t, 0.16, 0); add(mus, sq(ch[0] - 12, 0.2), t + B / 2, 0.1, 0)
                if k % 2 == 1: add(mus, marimba(ch[1 + k % 3] + 12, 0.5), t, 0.13, -0.25)
            elif bed == 'keynote':
                for q in range(4):
                    add(mus, blip(ch[(k * 4 + q) % 4] + 24), t + q * B / 4, 0.05, -0.35)
                    add(mus, blip(ch[(k * 4 + q + 1) % 4] + 24), t + q * B / 4 + 0.012 * (k % 8), 0.04, 0.35)
                if k % 2 == 0: add(mus, ebass(ch[0] - 24, 0.6), t, 0.35, 0); add(mus, kick(), t, 0.25, 0)
            elif bed == 'iso':
                add(mus, pizz(ch[0] - 12 if k % 2 == 0 else ch[1] - 12, 0.5), t, 0.3, -0.1)
                add(mus, glock(ch[1 + k % 3] + 24, 0.8), t + (B / 2 if k % 2 else 0), 0.07, 0.25)
                if k > 8: add(mus, shaker(), t + B / 2, 0.08, 0.3)
                if k > 16: add(mus, shaker(), t + B / 4, 0.05, -0.3); add(mus, shaker(), t + 3 * B / 4, 0.05, -0.3)
                if k % 4 == 0: add(mus, kick(), t, 0.3, 0)
            elif bed == 'news':
                for q in range(4): add(mus, sq(ch[0] - 12 + (12 if q == 2 else 0), 0.12), t + q * B / 4, 0.07, 0)
                if k % 2 == 0: add(mus, kick(), t, 0.4, 0)
                if k % 2 == 1: add(mus, snare(), t, 0.18, 0.1)
                if k % 8 == 0: add(mus, pad([m + 12 for m in ch], B * 8), t, 0.06, 0)
            elif bed == 'show':
                add(mus, kick(), t, 0.5, 0)
                if k % 2 == 1: add(mus, clap(), t, 0.3, 0.1)
                for q in (0.25, 0.5, 0.75): add(mus, hat(0.03), t + q * B, 0.05, 0.35)
                add(mus, ebass(ch[0] - 12 + (7 if k % 2 else 0), 0.3), t, 0.3, 0)
                add(mus, marimba(ch[(k * 3) % 4] + 12, 0.4), t + B / 2, 0.13, -0.25)
        t += B; k += 1
    tail = {'print': [0, 7, 12, 16], 'keynote': [0, 7, 14], 'iso': [0, 4, 7, 12, 16], 'news': [0, 7, 12], 'show': [0, 4, 7, 12, 16, 19]}[bed]
    for j, m in enumerate(tail): add(mus, glock(key + 24 + m, 2.4), END + 0.05 * j, 0.13, -0.3 + 0.12 * j)
    if bed == 'news': add(fx, timp(key - 12), END, 0.6, 0)
    for e in EV:
        t = e['t']; ty = e['type']
        if ty == 'cut': add(fx, click(), t, 0.7, 0); add(fx, thump(), t, 0.25, 0)
        elif ty == 'wipe': add(fx, whoosh(0.4, 0.05), t - 0.2, 0.5)
        elif ty == 'knife': tt = t_(0.14); add(fx, bp(noise(0.14), 3000, 11000) * np.exp(-tt / 0.03), t, 0.45, 0.15)
        elif ty == 'tick': add(fx, tick(), t, 0.5, 0.2); add(fx, blip(key + 36), t, 0.12, 0.2)
        elif ty == 'pop': add(fx, bloop(76 + rng.integers(0, 8)), t, 0.18, rng.uniform(-0.4, 0.4))
        elif ty == 'hit': add(fx, thump(), t, 0.5, 0); add(fx, piano(key + 24, 0.9), t, 0.16, 0)
        elif ty == 'stamp': add(fx, stamp(), t, 0.9, 0); add(fx, click(), t, 0.5, 0)
        elif ty == 'ding': add(fx, ding(key + 43), t, 0.22, 0)
        elif ty == 'buzz': add(fx, buzz(), t, 0.25, 0)
        elif ty == 'flap':
            for q in range(e.get('n', 6)): add(fx, click(), t + q * 0.035, 0.35, rng.uniform(-0.3, 0.3))
        elif ty == 'whoosh': add(fx, whoosh(0.5, 0.05), t - 0.1, 0.5)
        elif ty == 'shutter': add(fx, click(), t, 0.6, 0); add(fx, click(), t + 0.05, 0.4, 0)
        elif ty == 'timp': add(fx, timp(key - 12), t, 0.6, 0)
        elif ty == 'logo': add(fx, glock(key + 36, 1.4), t, 0.15)
    finish(here, mus, fx, N, over=over)
