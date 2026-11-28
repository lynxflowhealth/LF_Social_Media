"""Do you own…? — pen foley + a small mallet/plucked score + the ElevenLabs take → out/mix.wav (48 kHz stereo).
Sketchnote sound palette, synthesized in numpy (no sample downloads): marimba, pizzicato, kalimba, glockenspiel, harp,
vibraphone. Pen-only opening; a rising kalimba note on each "yes!"; music stops dead on "Never." (pen and voice only);
vibraphone + harp return warm with the yellow thread; glockenspiel on the logo; a closing harp chord.
Reads events.json (window.EV: one event per stroke + cues). Run: LIB=<library> $LIB/.venv/bin/python mix.py
"""
import json, os, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, bp, lp, hp, noise, add, compress, whoosh  # noqa: E402

EVJ = json.load(open(os.path.join(HERE, 'events.json'))); EV = EVJ['ev']; DUR = EVJ['dur']; N = int(DUR * SR)
CUE = {e['name']: e['t'] for e in EV if e['type'] == 'cue'}
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
db = lambda x: 10 ** (x / 20)
buf = lambda: np.zeros((N, 2), np.float32)
rng = np.random.default_rng(5)
def env(x, a=0.003): n = min(len(x), int(a * SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, n); return x

# ---------- instruments ----------
def marimba(m, d=0.9):
    tt = t_(d); f = hz(m)
    return env(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.32) + 0.35 * np.sin(2 * np.pi * f * 3.93 * tt) * np.exp(-tt / 0.05) + 0.08 * np.sin(2 * np.pi * f * 9.2 * tt) * np.exp(-tt / 0.015))
def pizz(m, d=0.7):
    tt = t_(d); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * tt) / k ** 1.3 * np.exp(-tt * (5 + 3 * k)) for k in range(1, 7))
    return env(lp(x + bp(noise(d), 300, 1800) * np.exp(-tt / 0.01) * 0.3, 2600))
def kalimba(m, d=1.4):
    tt = t_(d); f = hz(m)
    return env(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.7) + 0.3 * np.sin(2 * np.pi * f * 5.4 * tt) * np.exp(-tt / 0.06) + 0.25 * np.sin(2 * np.pi * f * 2.02 * tt) * np.exp(-tt / 0.25))
def glock(m, d=1.4):
    tt = t_(d); f = hz(m); return env(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.5) + 0.3 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt / 0.09), 0.001)
def harp(m, d=2.2):
    tt = t_(d); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * tt) / k ** 1.6 * np.exp(-tt * (1.1 + 1.4 * k)) for k in range(1, 8)); return env(x, 0.002)
def vibes(m, d=2.4):
    tt = t_(d); f = hz(m); trem = 1 + 0.25 * np.sin(2 * np.pi * 5.2 * tt)
    return env((np.sin(2 * np.pi * f * tt) + 0.2 * np.sin(2 * np.pi * f * 4 * tt) * np.exp(-tt / 0.2)) * np.exp(-tt / 1.3) * trem)

mus, pen = buf(), buf()
B = 60 / 112   # 112 BPM
F_MAJ = [65, 69, 72, 77]; D_MIN = [62, 65, 69, 74]
# a rising kalimba note on each "yes!"
for i, k in enumerate(['tick1', 'tick2', 'tick3', 'tick4']): add(mus, kalimba([72, 76, 79, 84][i]), CUE[k], 0.5, -0.3 + 0.2 * i)
# marimba ostinato from the first "yes" to "Never." (thinner, minor, under "how often do they talk")
t = CUE['tick1']; k = 0
while t < CUE['never'] - 0.02:
    talk = t >= CUE['talk']
    ns = D_MIN if talk else F_MAJ
    if not talk or k % 2 == 0: add(mus, marimba(ns[(k * 2) % 4] + (0 if k % 4 else 0)), t, 0.22 if not talk else 0.16, 0.15)
    if k % 4 == 0: add(mus, pizz(ns[0] - 24), t, 0.4, -0.1)
    t += B / 2; k += 1
# Never: hard stop (the score is cut at the frame below), then a calm pizz + single vibes under "more devices…"
for j, (dt, m) in enumerate([(0.0, 50), (B * 2, 57), (B * 4, 53)]): add(mus, pizz(m), CUE['more'] + dt, 0.35, -0.1)
add(mus, vibes(69, 2.0), CUE['more'] + 0.2, 0.18, 0.2)
# the yellow thread: warm return, harp rising with the line, vibraphone chord, marimba back
L = CUE['lynx']
for j, m in enumerate([53, 57, 60, 65, 69, 72, 77]): add(mus, harp(m, 1.8), L + j * (CUE['timeline'] - L) / 7, 0.22, -0.4 + j * 0.12)
for m in (65, 69, 72, 76): add(mus, vibes(m, 3.0), CUE['timeline'], 0.12, 0.0)
t = CUE['timeline']; k = 0
while t < CUE['cta2']:
    add(mus, marimba(F_MAJ[(k * 3) % 4] + 12 * (k % 8 == 7)), t, 0.18, 0.2)
    if k % 4 == 0: add(mus, pizz(41), t, 0.35, -0.1)
    t += B / 2; k += 1
for j, m in enumerate([84, 88, 91]): add(mus, glock(m), CUE['logo'] + 0.08 * j, 0.22, 0.25)
# closing: harp chord on "Comment the number", glockenspiel on the underline
for j, m in enumerate([53, 60, 65, 69, 72, 77]): add(mus, harp(m, 2.4), CUE['cta2'] + 0.03 * j, 0.24, -0.3 + 0.12 * j)
add(mus, glock(89, 1.8), CUE['cta2'] + 0.55, 0.22, 0.3)

# ---------- pen foley from every stroke ----------
def scratch(d, lo, hi, rate, v):
    tt = t_(d); n = bp(noise(d), lo, hi)
    ph = np.cumsum(rate * (1 + 0.35 * np.sin(2 * np.pi * 0.9 * tt + rng.random() * 6)) / SR)
    g = np.abs(np.sin(np.pi * ph)) ** 1.4
    return n * g * np.minimum(1, tt / 0.02) * np.minimum(1, (d - tt) / 0.03) * v
for e in EV:
    if e['type'] == 'cue': continue
    d = max(0.06, min(1.2, e['d']))
    if e['type'] == 'pen': add(pen, scratch(d, 2400, 6500, 9, 0.11), e['t'], 1.0, e['pan'] * 0.6)
    elif e['type'] == 'write': add(pen, scratch(d, 2200, 6000, 13, 0.1), e['t'], 1.0, e['pan'] * 0.6)
    elif e['type'] == 'marker': add(pen, scratch(d, 700, 3200, 5, 0.08), e['t'], 1.0, e['pan'] * 0.6)
# pull-back whoosh
add(pen, whoosh(0.8, 0.08), 17.1, 1.0)

# ---------- voice + mix ----------
vox = buf(); vm = np.zeros(N)
y, sr = sf.read(os.path.join(HERE, 'vo', 'take1_edit.wav'))
if y.ndim > 1: y = y.mean(1)
if sr != SR: y = np.interp(np.arange(int(len(y) * SR / sr)) * sr / SR, np.arange(len(y)), y)
y = compress(y / np.abs(y).max() * 0.8, thr=0.25, ratio=2.5); y = y / np.abs(y).max() * 0.9
add(vox, y, 0.15)
for L_ in json.load(open(os.path.join(HERE, 'vo', 'timing.json'))).values(): a = int(L_['t'] * SR); vm[a:a + int((L_['d'] + 0.1) * SR)] = 1
blk = 48; o = np.zeros(N // blk + 1); v = 0.
for i in range(len(o)):
    x = vm[i * blk:(i + 1) * blk].max() if i * blk < N else 0
    c = np.exp(-blk / (0.05 * SR)) if x > v else np.exp(-blk / (0.3 * SR)); v = x + (v - x) * c; o[i] = v
duck = np.repeat(o, blk)[:N][:, None]
music = mus * (1 - duck * (1 - db(-7))) * db(-5)
pens = pen * (1 - duck * (1 - db(-12)))
# the hard stop on "Never." until the calm notes come in
i0, i1 = int(CUE['never'] * SR), int(CUE['more'] * SR)
music[i0:i1] *= 0; music[i0 - 120:i0] *= np.linspace(1, 0, 120)[:, None]
mix = music + pens + vox
mix = np.stack([hp(mix[:, 0], 50), hp(mix[:, 1], 50)], 1); mix = mix / np.abs(mix).max() * db(-1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12); vk = vm > 0
print('mix written', round(N / SR, 2), 's; voice RMS', round(rms(vox[vk]), 1), '; music under voice', round(rms(music[vk]), 1), '; pens under voice', round(rms(pens[vk]), 1))
