"""Between visits: Instruction Manual sound palette, synthesized in numpy -> out/mix.wav.
A small tidy ensemble that counts steps (pizzicato, marimba, glockenspiel, felt piano), one bright note per new part rising
through the chord, paper foley (page slides on pans), a rubber stamp for every ✗ and ✓, the music stopping dead before the ✗,
and near silence then a single chime at the end. Voice ~10 dB over the music. Run: LIB=<library> $LIB/.venv/bin/python mix.py
"""
import json, os, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, bp, lp, hp, noise, add, compress, whoosh  # noqa: E402
EVJ = json.load(open(os.path.join(HERE, 'events.json'))); EV = EVJ['ev']; DUR = EVJ['dur']; N = int(DUR * SR)
T = {e['type']: e['t'] for e in EV}
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12); db = lambda x: 10 ** (x / 20); buf = lambda: np.zeros((N, 2), np.float32)
def env(x, a=0.003): n = min(len(x), int(a * SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, n); return x
def pizz(m, d=0.5): tt = t_(d); f = hz(m); return env(lp(sum(np.sin(2 * np.pi * f * k * tt) / k ** 1.3 * np.exp(-tt * (6 + 3 * k)) for k in range(1, 6)), 2200))
def marimba(m, d=0.7): tt = t_(d); f = hz(m); return env(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.25) + 0.3 * np.sin(2 * np.pi * f * 3.93 * tt) * np.exp(-tt / 0.04))
def glock(m, d=1.4): tt = t_(d); f = hz(m); return env(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.5) + 0.3 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt / 0.09), 0.001)
def felt(m, d=1.2): tt = t_(d); f = hz(m); return env(lp(sum(np.sin(2 * np.pi * f * k * tt) / k ** 2 * np.exp(-tt * (2 + k)) for k in range(1, 6)), 1800), 0.01)
def stamp(): tt = t_(0.18); return lp(noise(0.18), 900) * np.exp(-tt / 0.03) * 1.4 + np.sin(2 * np.pi * 85 * tt) * np.exp(-tt / 0.05)
mus, fx = buf(), buf()
B = 0.5; CH = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
def groove(t0, t1, voices=2):
    t = t0; k = 0
    while t < t1 - 0.01:
        ch = CH[(k // 8) % 4]
        if k % 2 == 0: add(mus, pizz(ch[0] - 12), t, 0.4, -0.1)
        if voices >= 2: add(mus, marimba(ch[k % 3] + 12), t + (B / 2 if k % 2 else 0), 0.13, 0.2)
        if voices >= 3 and k % 4 == 2: add(mus, felt(ch[2] + 12), t, 0.12, -0.25)
        t += B; k += 1
groove(0.1, T['cross'] - 0.35, 2)                  # stops dead before the ✗
groove(T['cross'] + 0.5, T['end'] - 0.6, 3)
# one bright note per new part, rising through the chord
for k, m in (('portal', 72), ('s1', 76), ('send', 79), ('s2', 79), ('summary', 84), ('s3', 84), ('clear', 88)):
    add(mus, glock(m), T[k], 0.16, 0.25)
# stamps for every ✗ and ✓
for k, dt in (('cross', 0), ('tickR', 0), ('months', .25), ('fine', .5), ('clear', .3)): add(fx, stamp(), T[k] + dt, 0.35, 0.1)
# page slides on the pans, a soft whoosh on the pull back
for k in ('s1', 's2', 's3'): add(fx, lp(noise(0.5), 1600) * np.sin(np.pi * t_(0.5) / 0.5) ** 2 * 0.1, T[k] - 0.05, 1.0, 0.2)
add(fx, whoosh(1.1, 0.05), T['whole'], 1.0)
add(fx, bp(noise(0.06), 800, 3000) * np.exp(-t_(0.06) / 0.015) * 0.3, T['send'] + 1.0, 1.0, 0)
# the end: near silence, then a single chime as the last part turns yellow
for j, m in enumerate([84, 88, 91]): add(mus, glock(m, 2.4), T['end'] + 0.6 + 0.05 * j, 0.2, 0.15)
add(mus, felt(48, 2.8), T['end'] + 0.6, 0.2, 0)
# voice + mix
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
music = mus * (1 - duck * (1 - db(-12))) * db(-4)   # owner, 2 Dec: voice clearly over the music (duck 12 dB)
fxs = fx * (1 - duck * (1 - db(-10)))
mix = music + fxs + vox
mix = np.stack([hp(mix[:, 0], 40), hp(mix[:, 1], 40)], 1); mix = mix / np.abs(mix).max() * db(-1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12); vk = vm > 0
print('mix written', round(N / SR, 2), 's; voice RMS', round(rms(vox[vk]), 1), '; music under voice', round(rms(music[vk]), 1), '; fx under voice', round(rms(fxs[vk]), 1))
