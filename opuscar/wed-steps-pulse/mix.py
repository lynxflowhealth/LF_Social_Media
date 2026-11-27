"""Steps and your pulse — score (data sonification + bed) + foley + ambience + narration → mix.wav (48 kHz stereo).
Reads events.json (export of the picture's window.EV). All synthesis is numpy; no samples.
Run from anywhere with the library's venv: $LIB/.venv/bin/python mix.py   (LIB must be set)
"""
import os, sys, json, numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']
sys.path.insert(0, LIB)
from core.audio.sfx import SR, bp, lp, hp, compress, whoosh, thump

EVJ = json.load(open(os.path.join(HERE, 'events.json'))); EV, DUR = EVJ['ev'], EVJ['dur']
N = int(round(DUR * SR)); B = 60 / 90; T = lambda k: k * B
STOP, RESUME = 8.0, T(13)
rng = np.random.default_rng(90)
tt = lambda d: np.arange(int(round(d * SR))) / SR
nz = lambda d: rng.standard_normal(int(round(d * SR)))
db = lambda x: 10 ** (x / 20)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
def buf(): return np.zeros((N, 2), np.float32)
def put(dst, x, t, g=1.0, pan=0.0):
    i = int(round(t * SR)); x = np.asarray(x, np.float32)
    if i < 0: x = x[-i:]; i = 0
    if i >= N: return
    n = min(len(x), N - i); l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    if x.ndim == 1: dst[i:i + n, 0] += x[:n] * g * l * 1.414; dst[i:i + n, 1] += x[:n] * g * r * 1.414
    else: dst[i:i + n] += x[:n] * g

# ================= score =================
PENTA = [2, 4, 6, 9, 11]                       # D major pentatonic
def snap_penta(m): return float(min((abs(m - (o * 12 + pc)), o * 12 + pc) for o in range(4, 9) for pc in PENTA)[1])
def plonk(f, tau, vel=1.0, index=.4, dur=None):  # low-pass-gate "plonk": sine + FM, brightness rises with the value
    dur = dur or min(4.0, tau * 7 + .05); t = tt(dur)
    env = np.exp(-t / tau); a = int(.003 * SR); env[:a] *= np.linspace(0, 1, a)
    benv = np.exp(-t / (tau * .55))
    mod = np.sin(2 * np.pi * f * 2 * t) * index * benv
    x = (np.sin(2 * np.pi * f * t + mod) + .22 * np.sin(4 * np.pi * f * t + mod * .5) * benv) * env
    x += np.sin(2 * np.pi * 110 * t) * np.exp(-t / .012) * .15
    return (x * vel).astype(np.float32)
data, pad, beat = buf(), buf(), buf()
evs = sorted(EV, key=lambda e: e['t'])
# the question mark: one soft plonk
put(data, plonk(hz(74), .9, .7, .35), next(e['t'] for e in evs if e['type'] == 'qmark'), .45, -.2)
# bars: pitch = steps (rising, pentatonic); the trend is heard before it is read
for e in [e for e in evs if e['type'] == 'bar']:
    m = snap_penta(62 + (e['v'] - 3000) / 5500 * 17); put(data, plonk(hz(m), .42, .85, .3 + .9 * e['i'] / 6), e['t'], .5, -.45 + .15 * e['i'])
# dots: pitch = resting pulse (falling), each replayed as it settles
for e in [e for e in evs if e['type'] == 'dot']:
    m = snap_penta(62 + (e['v'] - 66) / 8 * 17); put(data, plonk(hz(m), .5, .75, .5), e['t'], .42, -.45 + .15 * e['i'])
# stamp + ending
stamp_t = next(e['t'] for e in evs if e['type'] == 'stamp')
put(data, plonk(hz(74), 1.4, .9, .6), stamp_t, .45); put(data, plonk(hz(81), 1.2, .6, .5), stamp_t, .3, .2)
end_t = next(e['t'] for e in evs if e['type'] == 'end')
put(data, plonk(hz(86), 1.6, .8, .4), end_t, .4, .1); put(data, plonk(hz(74), 1.8, .7, .3), end_t, .35, -.1)
# bed: soft kick on 1 and 3 + shaker 16ths (bars 2–3), back for the ending
def kick():
    t = tt(.35); f = 55 + 70 * np.exp(-t / .03); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / .12) * .9
def shaker(v):
    return hp(nz(.05), 6000) * np.exp(-tt(.05) / .012) * v
for k in range(4, 12, 2): put(beat, kick(), T(k), .5)
for s in range(16, 48): put(beat, shaker(.09 if s % 4 == 2 else .05), T(s / 4), 1.0, .3)
for k in range(24, 29, 2): put(beat, kick(), T(k), .45)
for s in range(96, 116): put(beat, shaker(.08 if s % 4 == 2 else .045), T(s / 4), 1.0, .3)
# pad: detuned saws, low-passed; D maj → brighter D maj add9 at the label/headline
def sawpad(midis, d, cut):
    t = tt(d); x = np.zeros_like(t)
    for m in midis:
        for det in (-7, 0, 6):
            f = hz(m) * 2 ** (det / 1200); x += 2 * ((t * f + rng.random()) % 1) - 1
    x = lp(lp(x / (len(midis) * 3), cut), cut)
    return x * np.minimum(1, t / .6) * np.clip((d - t) / .8, 0, 1)
put(pad, sawpad([50, 57, 62, 66], T(20) - RESUME + .4, 900), RESUME, .28)
put(pad, sawpad([50, 57, 62, 64, 66, 69], DUR - T(20), 1500), T(20), .26)
sub = np.sin(2 * np.pi * hz(38) * tt(DUR - RESUME)) * np.minimum(1, tt(DUR - RESUME) / .8) * np.clip((DUR - RESUME - tt(DUR - RESUME)) / 1.0, 0, 1)
sub = sub + .3 * np.sin(2 * np.pi * hz(50) * tt(DUR - RESUME))        # 2nd harmonic so it speaks on phones
put(pad, sub * .12, RESUME)
music = data + pad + beat

# ================= foley: graphite, paper, wood =================
fol = buf()
def tap(v=1.0, bright=1.0):
    d = .07; t = tt(d)
    return (bp(nz(d), 1800 * bright, 6500) * np.exp(-t / .0022) + bp(nz(d), 180, 900) * np.exp(-t / .009) * .7 + np.sin(2 * np.pi * 150 * t) * np.exp(-t / .01) * .35) * v
def scratch(d, rate=10, v=1.0, lo=1800, hi=6500):
    t = tt(d); n = bp(nz(d), lo, hi) + .35 * bp(nz(d), 500, 1500)
    ph = np.cumsum(rate * (1 + .35 * np.sin(2 * np.pi * .9 * t + rng.random() * 6)) / SR)
    strokes = np.abs(np.sin(np.pi * ph)) ** 1.6 * (.6 + .4 * np.sin(2 * np.pi * 2.3 * t) ** 2)
    return n * strokes * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .05) * v
def ruler(d, v=1.0):
    t = tt(d); n = nz(d); out = np.zeros_like(n)
    for i in range(0, len(n), 2400):
        f = 1200 + 2200 * i / len(n); out[i:i + 2400] = bp(n[max(0, i - 4800):i + 2400], f * .6, f * 1.6)[-len(n[i:i + 2400]):]
    return out * np.minimum(1, t / .04) * np.minimum(1, (d - t) / .08) * v
def wood(v=1.0, f=1.0):
    d = .08; t = tt(d)
    return (sum(a * np.sin(2 * np.pi * fr * f * t) * np.exp(-t / tau) for fr, a, tau in [(820, .6, .018), (1650, .4, .01), (2900, .25, .006)]) + hp(nz(d), 2000) * np.exp(-t / .002) * .5) * v
for e in evs:
    ty, t0 = e['type'], e['t']
    if ty == 'write': put(fol, scratch(e['d'], 11, .12), t0, 1.0, e.get('pan', 0))
    elif ty == 'pull': put(fol, scratch(e['d'], 4, .08, 1200, 5000), t0, 1.0, -.45 + .15 * e['i'])
    elif ty == 'bar': put(fol, tap(.3, 1.1), t0 - .004, 1.0, -.45 + .15 * e['i'])
    elif ty == 'ruler': put(fol, ruler(e['d'], .07), t0, 1.0, -.2)
    elif ty == 'ratchet': put(fol, wood(.22, 1.4 + .15 * e['i']), t0, 1.0, -.3)
    elif ty == 'dot': put(fol, tap(.18, 1.3), t0, 1.0, -.45 + .15 * e['i'])
    elif ty == 'flip': put(fol, whoosh(.36, .12), t0, 1.0, .1)
    elif ty == 'flipland': put(fol, wood(.28, .9), t0, 1.0, .1)
    elif ty == 'strike': put(fol, scratch(e['d'], 3, .16, 1500, 6000), t0, 1.0, -.1)
    elif ty == 'stamp': put(fol, thump(.5, 80), t0); put(fol, bp(nz(.06), 300, 2500) * np.exp(-tt(.06) / .01) * .4, t0)
    elif ty == 'exit': put(fol, whoosh(.5, .06), t0, 1.0, .5)
mo = next(e for e in evs if e['type'] == 'morph')
sw = whoosh(mo['d'], .18); d = len(sw) / SR; t = tt(d)[:len(sw)]
put(fol, np.stack([sw * np.cos(t / d * np.pi / 2), sw * np.sin(t / d * np.pi / 2)], 1), mo['t'])

# ================= ambience =================
amb = buf()
room = lp(np.cumsum(nz(DUR)) * .01, 300); room -= lp(room, 20); room /= np.abs(room).max()
put(amb, room * db(-50), 0)
# outdoors under "walked": air + a few birds, J-cut in at 0, gone by the bars
d = 4.2; t = tt(d); air = lp(nz(d), 700) * np.minimum(1, t / .4) * np.clip((d - t) / 1.6, 0, 1)
put(amb, np.stack([air, np.roll(air, 4000)], 1) * db(-36), 0)
for k in range(6):
    t0 = .25 + k * .55 + rng.random() * .3; dd = .12 + rng.random() * .08; tb = tt(dd)
    f = 3200 + 1400 * rng.random() + 900 * np.sin(2 * np.pi * (14 + 6 * rng.random()) * tb)
    chirp = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tb / dd) ** 2
    put(amb, chirp * db(-40) * (1 - k / 7), t0, 1.0, rng.uniform(-.7, .7))

# ================= narration =================
lines = json.load(open(os.path.join(HERE, 'lines.json'))); vox = buf(); vmask = np.zeros(N)
for L in lines:
    y, sr = sf.read(os.path.join(HERE, 'voices', L['id'] + '.wav'))
    if y.ndim > 1: y = y.mean(1)
    if sr != SR: y = np.interp(np.arange(int(len(y) * SR / sr)) * sr / SR, np.arange(len(y)), y)
    y = compress(y / np.abs(y).max() * .8, thr=.2, ratio=3.0); y = y / np.abs(y).max() * .9
    put(vox, y, L['t']); a = int(L['t'] * SR); vmask[a:a + len(y)] = 1
blk = 48; o = np.zeros(N // blk + 1); v = 0.0
for i in range(len(o)):
    x = vmask[i * blk:(i + 1) * blk].max() if i * blk < N else 0
    c = np.exp(-blk / (.06 * SR)) if x > v else np.exp(-blk / (.25 * SR)); v = x + (v - x) * c; o[i] = v
duck = np.repeat(o, blk)[:N]
music *= (1 - duck * (1 - db(-11)))[:, None]

mix = music * db(-2) + amb + fol * db(-2) + vox
i0, i1, nf = int(STOP * SR), int(RESUME * SR), 240               # true silence on every layer
mix[i0 - nf:i0] *= np.linspace(1, 0, nf)[:, None]; mix[i0:i1] = 0
mix = mix / np.abs(mix).max() * db(-1)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print('mix written; silence peak', round(20 * np.log10(np.abs(mix[i0:i1]).max() + 1e-12), 1), 'dB; voice RMS', round(rms(vox[vmask > 0]), 1), 'music RMS under voice', round(rms((music * db(-2))[vmask > 0]), 1), 'foley+amb under voice', round(rms((amb + fol * db(-2))[vmask > 0]), 1))
