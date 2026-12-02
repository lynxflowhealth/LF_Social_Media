"""3, 6, 12 months vs every hour: Oscilloscope Math sound palette, synthesized in numpy -> out/mix.wav.
The signal is audible: a soft tone that follows the year's trace while the beam draws it. Plucked synth lead (A minor, then
A major once the evidence lands), sine bells on each amber visit cursor, blips for readings and notes, relay clacks, a faint
electrical hum. Music ducked ~10 dB under the voice. Run: LIB=<library> $LIB/.venv/bin/python mix.py
"""
import json, os, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, bp, lp, hp, noise, add, compress, whoosh  # noqa: E402
EVJ = json.load(open(os.path.join(HERE, 'events.json'))); EV = EVJ['ev']; DUR = EVJ['dur']; N = int(DUR * SR)
S = {e['type']: e['t'] for e in EV if e['type'] not in ('dot', 'note', 'vo')}
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12); db = lambda x: 10 ** (x / 20); buf = lambda: np.zeros((N, 2), np.float32)
def env(x, a=0.003): n = min(len(x), int(a * SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, n); return x
def pluck(m, d=0.8, rich=1): tt = t_(d); f = hz(m); return env(sum(np.sin(2 * np.pi * f * k * tt) / k ** 1.4 * np.exp(-tt * (3 + 2.5 * k)) for k in range(1, 1 + rich)))
def bell(m, d=1.8): tt = t_(d); f = hz(m); return env(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.7) + 0.25 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt / 0.15), 0.001)
def bass(m, d=0.9): tt = t_(d); f = hz(m); return env(lp(np.sin(2 * np.pi * f * tt) + 0.4 * np.sin(4 * np.pi * f * tt), 700) * np.exp(-tt / 0.45), 0.01)
def blip(f=2200, d=0.05): tt = t_(d); return np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.012)
def clack(): return bp(noise(0.04), 800, 4000) * np.exp(-t_(0.04) / 0.006)
mus, fx = buf(), buf()
hd = S['whole'] - 0.3; tt = t_(hd); add(fx, (np.sin(2 * np.pi * 60 * tt) * 0.5 + np.sin(2 * np.pi * 120 * tt) * 0.25) * 0.006 * np.minimum(1, (hd - tt) / 0.4), 0, 1.0)   # the hum fades before the last line
# the year's signal, audible while the beam draws it (pitch follows the trace's slow swell)
d = S['h24'] + 1.6 - S['you']; tt = t_(d); f = 220 * (1 + 0.08 * np.sin(2 * np.pi * tt / d * 12 * 0.5) + 0.03 * np.sin(2 * np.pi * 7 * tt))
add(mus, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tt / 0.3) * np.minimum(1, (d - tt) / 0.5), S['you'], 0.05, 0)
MIN = [57, 60, 64, 69]; MAJ = [57, 61, 64, 69]; t = 0.3; k = 0
while t < S['whole'] - 0.2:
    ch = MAJ if t >= S['ev'] else MIN
    add(mus, pluck(ch[k % 4] + 12, 0.9, 2), t, 0.12, -0.25 + 0.15 * (k % 4))
    if k % 4 == 0: add(mus, bass(ch[0] - 12), t, 0.32, 0)
    t += 0.5; k += 1
for key, m in (('m3', 76), ('m6', 79), ('m12', 83), ('snap', 76)): add(mus, bell(m), S[key], 0.16, 0.2)
for e in EV:
    if e['type'] == 'dot': add(fx, blip(2600, 0.03), e['t'], 0.03, 0.3)
    if e['type'] == 'note': add(fx, blip(1700, 0.06), e['t'], 0.07, -0.2)
for key in ('you', 'insight', 'ev'): add(fx, clack(), S[key], 0.4, 0)
for j, m in enumerate([57, 64, 69, 73, 76]): add(mus, bell(m + 12, 3.0), S['whole'] + 2.1 + 0.08 * j, 0.13, -0.3 + 0.15 * j)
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
music = mus * (1 - duck * (1 - db(-7))) * db(-3); fxs = fx * (1 - duck * (1 - db(-6)))
mix = music + fxs + vox
mix = np.stack([hp(mix[:, 0], 40), hp(mix[:, 1], 40)], 1); mix = mix / np.abs(mix).max() * db(-1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True); sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12); vk = vm > 0
print('mix written', round(N / SR, 2), 's; voice RMS', round(rms(vox[vk]), 1), '; music under voice', round(rms(music[vk]), 1), '; fx under voice', round(rms(fxs[vk]), 1))
