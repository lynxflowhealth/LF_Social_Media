"""W7 Is home monitoring being compromised? (Oscilloscope Math): the signal is audible (a soft tone per drawn beat, silent while
gated), plucked lead in A minor, sine bells on the amber marks, a relay clack when the gate closes, a falling tone on the payment
step, a whoosh at each scene, a bell chord + logo glock on the end card. -> out/mix.wav"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(HERE, '..', 'tools'))
import numpy as np
from mixkit import *  # noqa

EV, DUR, N = load(HERE)
S = {e['type']: e['t'] for e in EV if e['type'] in ('jan', 'gate', 'open', 'enr', 'pay', 'hook2', 'end')}
mus, fx = buf(N), buf(N)
def pl(m, d=0.8, rich=2): tt = t_(d); f = hz(m); return env(sum(np.sin(2 * np.pi * f * k * tt) / k ** 1.4 * np.exp(-tt * (3 + 2.5 * k)) for k in range(1, 1 + rich)))
def clack(): return bp(noise(0.04), 800, 4000) * np.exp(-t_(0.04) / 0.006)
tt = t_(DUR); add(fx, (np.sin(2 * np.pi * 60 * tt) * 0.5 + np.sin(2 * np.pi * 120 * tt) * 0.25) * 0.006, 0, 1.0)
CH = [[57, 60, 64, 69], [53, 57, 60, 65], [55, 59, 62, 67], [57, 60, 64, 69]]
t = 0.2; k = 0; B = 0.5
while t < S['end'] - 0.2:
    ch = CH[(k // 8) % 4]
    add(mus, pl(ch[k % 4] + 12, 0.8, 2), t, 0.13, -0.25 + 0.15 * (k % 4))
    if k % 4 == 0: add(mus, ebass(ch[0] - 12, 0.8), t, 0.3, 0)
    t += B; k += 1
for e in EV:
    t = e['t']; ty = e['type']
    if ty == 'beat' and e['on']: add(fx, env(np.sin(2 * np.pi * hz(64) * t_(0.22)) * np.exp(-t_(0.22) / 0.06)), t, 0.06, 0)
    elif ty == 'gate': add(fx, clack(), t, 0.6, 0); add(fx, clack(), t + 0.06, 0.4, 0)
    elif ty in ('jan', 'enr', 'pay', 'hook2'): add(fx, whoosh(0.5, 0.05), t - 0.25, 0.6)
    elif ty == 'open': add(mus, glock(81, 1.6), t, 0.16, 0.2)
    elif ty == 'mark': add(mus, glock(76, 1.6), t, 0.16, 0.2)
    elif ty == 'blip': add(fx, blip(88), t, 0.12, 0.2)
    elif ty == 'drop':
        d = 0.5; tt = t_(d); f = 880 * (1 - 0.5 * tt / d); add(fx, env(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.25)), t, 0.12, 0)
    elif ty == 'logo': add(fx, glock(93, 1.4), t, 0.14)
for j, m in enumerate([57, 64, 69, 73, 76]): add(mus, glock(m + 12, 3.0), S['end'] + 0.1 + 0.08 * j, 0.14, -0.3 + 0.15 * j)
finish(HERE, mus, fx, N, over=17.0)
