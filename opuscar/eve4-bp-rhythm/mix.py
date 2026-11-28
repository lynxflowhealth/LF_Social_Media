"""Morning or night?: Swiss Motion sound palette, synthesized in numpy -> out/mix.wav.
A steady 120 BPM grid (soft kick, closed hat, marimba ostinato, bass), print foley (letterpress clack on each row snap,
knife snick, paper slide), the exception sings (a sine glide following the orange line and the morning bars), a hard stop
on the knife downbeat, then the grid returns. Ducked ~10 dB under the voice. Run: LIB=<library> $LIB/.venv/bin/python mix.py
"""
import json, os, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, bp, lp, hp, noise, add, compress, whoosh  # noqa: E402
EVJ = json.load(open(os.path.join(HERE, 'events.json'))); EV = EVJ['ev']; DUR = EVJ['dur']; N = int(DUR * SR)
T = {e['type']: e['t'] for e in EV if e['type'] not in ('row', 'dot', 'vo')}
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12); db = lambda x: 10 ** (x / 20); buf = lambda: np.zeros((N, 2), np.float32)
def env(x, a=0.003): n = min(len(x), int(a * SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, n); return x
def marimba(m, d=0.6): tt = t_(d); f = hz(m); return env(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.22) + 0.3 * np.sin(2 * np.pi * f * 3.93 * tt) * np.exp(-tt / 0.04))
def bass(m, d=0.45): tt = t_(d); f = hz(m); return env(lp(np.sin(2 * np.pi * f * tt) + 0.5 * np.sin(4 * np.pi * f * tt), 600) * np.exp(-tt / 0.2), 0.008)
def kick(): tt = t_(0.3); return env(np.sin(2 * np.pi * 52 * (1 + 1.5 * np.exp(-tt / 0.02)) * tt) * np.exp(-tt / 0.09), 0.002)
def hat(): return hp(noise(0.05), 7000) * np.exp(-t_(0.05) / 0.01)
def clack(): return (bp(noise(0.03), 1200, 5000) * np.exp(-t_(0.03) / 0.005) + 0.4 * np.sin(2 * np.pi * 180 * t_(0.03)) * np.exp(-t_(0.03) / 0.01))
def snick(): tt = t_(0.12); return hp(noise(0.12), 3000) * np.exp(-tt / 0.03) * np.minimum(1, tt / 0.004)
mus, fx = buf(), buf()
B = 0.5
PAT = [57, 64, 60, 64, 57, 64, 62, 64]          # A minor until the exception, then C major
def grid(t0, t1, keyshift=0, voices=3):
    t = t0; k = 0
    while t < t1 - 0.01:
        if voices >= 1: add(mus, kick(), t, 0.35 if k % 2 == 0 else 0.0, 0)
        if voices >= 2: add(mus, hat(), t + B / 2, 0.12, 0.3)
        if voices >= 3: add(mus, marimba(PAT[k % 8] + 12 + keyshift), t, 0.16, -0.2 + 0.1 * (k % 4)); add(mus, marimba(PAT[(k + 3) % 8] + 12 + keyshift), t + B / 2, 0.1, 0.2)
        if k % 4 == 0: add(mus, bass((45 if keyshift == 0 else 48)), t, 0.4, 0)
        t += B; k += 1
grid(0.0, T['knife'] - 0.5, 0, 2)                  # opening: kick + hat only under the question
grid(T['sig'], T['grid'], 3, 3)                    # after the knife: the grid returns in C
grid(T['grid'], T['end'] - 0.5, 3, 3)
grid(T['end'], DUR - 1.2, 3, 2)
for j, m in enumerate([60, 64, 67, 72, 76]): add(mus, marimba(m + 12, 1.4), DUR - 1.4 + 0.06 * j, 0.14, -0.3 + 0.15 * j)
# print foley: rises, rows, dots, knife
for k in ('q', 'or', 'night', 'guess', 'grid', 'rhythm', 'end'): add(fx, clack(), T[k], 0.35, -0.2)
for e in EV:
    if e['type'] == 'row' and not e['surge']: add(fx, clack(), e['t'], 0.18, -0.4 + e['h'] / 30)
    if e['type'] == 'dot': add(fx, clack(), e['t'], 0.12, 0.3)
add(fx, snick(), T['knife'] - 0.16, 0.5, 0.1); add(fx, bp(noise(0.25), 300, 1500) * np.exp(-t_(0.25) / 0.08) * 0.3, T['knife'], 1.0, 0)
for k in ('guess', 'one', 'am', 'pm', 'like'): add(fx, bp(noise(0.2), 800, 3500) * np.sin(np.pi * t_(0.2) / 0.2) * 0.08, T[k] - 0.2, 1.0, 0.2)
# the exception sings: a sine glide rising with the orange line, again with the waking bars
def glide(t0, d, f0, f1, g):
    tt = t_(d); f = f0 * (f1 / f0) ** (tt / d); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tt / 0.08) * np.minimum(1, (d - tt) / 0.2)
    add(mus, x, t0, g, 0.1)
glide(T['sig'], 1.4, 330, 660, 0.12); glide(T['wake'] - 0.1, 1.3, 392, 784, 0.1)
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
music = mus * (1 - duck * (1 - db(-9))) * db(-3)
fxs = fx * (1 - duck * (1 - db(-8)))
mix = music + fxs + vox
mix = np.stack([hp(mix[:, 0], 40), hp(mix[:, 1], 40)], 1); mix = mix / np.abs(mix).max() * db(-1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12); vk = vm > 0
print('mix written', round(N / SR, 2), 's; voice RMS', round(rms(vox[vk]), 1), '; music under voice', round(rms(music[vk]), 1), '; fx under voice', round(rms(fxs[vk]), 1))
