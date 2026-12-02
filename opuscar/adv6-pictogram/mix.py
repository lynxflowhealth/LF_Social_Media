"""Three things to bring (midday advocacy 6, Pictogram Motion): beat-locked broadcast score + pops + the ElevenLabs take -> out/mix.wav.
Synthesized in numpy: a soft kick and shaker on a 120 BPM grid, pizzicato bass and marimba in F major, a whoosh + snap on every grid
transition, a bubbly pluck for each pictogram/chip, a wood tick for each recap tick, a bell chord on the end card.
Music ducked 12 dB under the voice (owner, 2 Dec: the voice clearly over the music). Run: LIB=<library> $LIB/.venv/bin/python mix.py
"""
import json, os, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, bp, lp, hp, noise, add, compress, whoosh  # noqa: E402
EVJ = json.load(open(os.path.join(HERE, 'events.json'))); EV = EVJ['ev']; DUR = EVJ['dur']; N = int(DUR * SR)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12); db = lambda x: 10 ** (x / 20); buf = lambda: np.zeros((N, 2), np.float32)
rng = np.random.default_rng(6)
def env(x, a=0.002): n = min(len(x), int(a * SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, n); return x
def marimba(m, d=0.8): tt = t_(d); f = hz(m); return env(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.28) + 0.3 * np.sin(2 * np.pi * f * 3.93 * tt) * np.exp(-tt / 0.04))
def pizz(m, d=0.6): tt = t_(d); f = hz(m); return env(lp(sum(np.sin(2 * np.pi * f * k * tt) / k ** 1.3 * np.exp(-tt * (5 + 3 * k)) for k in range(1, 7)), 2200))
def kick(): tt = t_(0.3); return env(np.sin(2 * np.pi * (55 * (1 + 1.8 * np.exp(-tt / 0.03))) * tt) * np.exp(-tt / 0.09), 0.001)
def shaker(): tt = t_(0.08); return bp(noise(0.08), 5000, 11000) * np.exp(-tt / 0.02)
def bell(m, d=2.4): tt = t_(d); f = hz(m); return env(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.9) + 0.25 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt / 0.3), 0.001)
def bloop(m): tt = t_(0.16); f = hz(m) * (1 + 0.5 * np.exp(-tt / 0.02)); return env(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.05), 0.001)
mus, fx = buf(), buf()
CH = [[41, 53, 57, 60], [38, 50, 53, 57], [46, 53, 58, 62], [48, 55, 60, 64]]     # F  Dm  Bb  C
B = 0.5; k = 0; t = 0.0; END = DUR - 2.6
while t < END:
    ch = CH[(k // 8) % 4]
    if k % 2 == 0: add(mus, kick(), t, 0.55, 0)
    add(mus, shaker(), t + B / 2, 0.12, 0.3 if k % 2 else -0.3)
    if k % 4 == 0: add(mus, pizz(ch[0] - 12), t, 0.5, -0.05)
    if k % 2 == 1: add(mus, pizz(ch[1] - 12, 0.4), t, 0.25, -0.05)
    add(mus, marimba(ch[1 + k % 3] + 12, 0.6), t + (B / 2 if k % 4 == 3 else 0), 0.12, 0.25)
    t += B; k += 1
for j, m in enumerate([65, 69, 72, 77, 81]): add(mus, bell(m), END + 0.04 * j, 0.14, -0.3 + 0.15 * j)
for e in EV:
    if e['type'] == 'cut': add(fx, whoosh(0.4, 0.05), e['t'] - 0.18, 0.6); add(fx, bp(noise(0.06), 1500, 6000) * np.exp(-t_(0.06) / 0.012), e['t'], 0.5, 0)
    if e['type'] == 'pop': add(fx, bloop(76 + rng.integers(0, 8)), e['t'], 0.22, rng.uniform(-0.4, 0.4))
    if e['type'] == 'tick': add(fx, bp(noise(0.05), 900, 2600) * np.exp(-t_(0.05) / 0.01), e['t'], 0.45, 0.2); add(fx, marimba(84, 0.3), e['t'], 0.27, 0.2)
    if e['type'] == 'title': add(fx, lp(noise(0.12), 900) * np.exp(-t_(0.12) / 0.03), e['t'], 0.35, 0)
    if e['type'] == 'write': d = e.get('d', 0.8); tt = t_(d); add(fx, bp(noise(d), 2500, 7000) * (0.4 + 0.6 * np.abs(np.sin(2 * np.pi * 7 * tt))) * 0.25, e['t'], 0.5, -0.2)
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
music = mus * (1 - duck * (1 - db(-12))) * db(-3)   # owner, 2 Dec: voice clearly over the music (duck 12 dB)
fxs = fx * (1 - duck * (1 - db(-10)))
mix = music + fxs + vox
mix = np.stack([hp(mix[:, 0], 40), hp(mix[:, 1], 40)], 1); mix = mix / np.abs(mix).max() * db(-1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12); vk = vm > 0
print('mix written', round(N / SR, 2), 's; voice RMS', round(rms(vox[vk]), 1), '; music under voice', round(rms(music[vk]), 1), '; fx under voice', round(rms(fxs[vk]), 1))
