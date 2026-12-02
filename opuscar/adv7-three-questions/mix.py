"""Three questions before you leave (midday advocacy 7): Blueprint sound palette from eve5-pulse-ox, synthesized in numpy -> out/mix.wav.
Two-voice harpsichord invention (D minor -> D major on the hook's return), pizzicato bass, celesta; pen scratch and lettering foley;
a soft tone for the lit EXIT sign; a wood tick on each checked question; a music-box close.
Music ducked 12 dB under the voice (owner, 2 Dec: the voice clearly over the music). Run: LIB=<library> $LIB/.venv/bin/python mix.py
"""
import json, os, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, bp, lp, hp, noise, add, compress, whoosh  # noqa: E402
EVJ = json.load(open(os.path.join(HERE, 'events.json'))); EV = EVJ['ev']; DUR = EVJ['dur']; N = int(DUR * SR)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12); db = lambda x: 10 ** (x / 20); buf = lambda: np.zeros((N, 2), np.float32)
rng = np.random.default_rng(9)
def env(x, a=0.002): n = min(len(x), int(a * SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, n); return x
def harpsi(m, d=0.6):
    tt = t_(d); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * tt) * (0.9 ** k) / k ** 0.6 * np.exp(-tt * (4 + 1.5 * k)) for k in range(1, 12))
    return env(hp(x, 120))
def pizz(m, d=0.5): tt = t_(d); f = hz(m); return env(lp(sum(np.sin(2 * np.pi * f * k * tt) / k ** 1.3 * np.exp(-tt * (6 + 3 * k)) for k in range(1, 6)), 2000))
def celesta(m, d=1.4): tt = t_(d); f = hz(m); return env(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.45) + 0.2 * np.sin(2 * np.pi * f * 4 * tt) * np.exp(-tt / 0.08), 0.001)
mus, fx = buf(), buf()
CUT = sorted(e['t'] for e in EV if e['type'] in ('cut', 'wide'))
# two-voice invention in D minor -> D major at the number; 112 BPM sixteenths for the upper voice, eighths below
B = 60 / 112; SUBJ = [62, 65, 69, 67, 65, 64, 62, 61, 62, 64, 65, 67, 69, 70, 69, 67]; BASS = [50, 45, 46, 43, 45, 38, 41, 45]
NUM = next(e['t'] for e in EV if e['type'] == 'number')
t = 0.3; k = 0
while t < DUR - 2.5:
    maj = 2 if t >= NUM else 0
    m = SUBJ[k % 16] + (1 if (maj and SUBJ[k % 16] % 12 == 5) else 0)
    if t > 2.0 or k % 2 == 0: add(mus, harpsi(m + 12, 0.4), t, 0.13, 0.25)
    if k % 2 == 0 and t > 5.5: add(mus, harpsi(SUBJ[(k // 2 + 5) % 16] + (1 if (maj and SUBJ[(k // 2 + 5) % 16] % 12 == 5) else 0), 0.6), t, 0.1, -0.25)   # the answer, an imitation
    if k % 4 == 0: add(mus, pizz(BASS[(k // 4) % 8] - 12 + (0 if not maj else 0)), t, 0.35, -0.05)
    t += B / 4; k += 1
for j, m in enumerate([74, 78, 81, 86]): add(mus, celesta(m, 1.6), NUM + 0.06 * j, 0.16, 0.2)
for j, m in enumerate([62, 66, 69, 74, 78]): add(mus, celesta(m + 12, 2.2), DUR - 2.3 + 0.12 * j, 0.14, -0.3 + 0.15 * j)
# the red LED: a soft sine with a slow swell
L = next(e['t'] for e in EV if e['type'] == 'led'); tt = t_(5.0); add(mus, np.sin(2 * np.pi * 880 * tt) * np.minimum(1, tt / 0.4) * np.exp(-tt / 2.2), L, 0.05, 0)
# paper foley: pen scratch per stroke (2–6 kHz grain, length = stroke), lettering bursts, T-square slides on cuts
def scratch(d, v):
    tt = t_(d); n = bp(noise(d), 2000, 6000); g = 0.4 + 0.6 * np.abs(bp(noise(d), 10, 40)) * 6
    return n * np.clip(g, 0, 1.5) * np.minimum(1, tt / 0.015) * np.minimum(1, (d - tt) / 0.03) * v
for e in EV:
    if e['type'] == 'pen': d = max(0.05, min(1.2, e['d'])); add(fx, scratch(d, 0.05 + 0.04 * min(1, e['len'] / 600)), e['t'], 1.0, rng.uniform(-0.4, 0.4))
    if e['type'] == 'write':
        d = max(0.05, min(1.0, e['d'])); tt = t_(d); bursts = (np.sin(2 * np.pi * 9 * tt + rng.random() * 6) > 0.2).astype(float)
        add(fx, scratch(d, 0.045) * lp(bursts, 60), e['t'], 1.0, rng.uniform(-0.3, 0.3))
for t in CUT: add(fx, lp(noise(0.35), 1800) * np.sin(np.pi * t_(0.35) / 0.35) ** 2 * 0.12, t - 0.2, 1.0, 0.3)
for e in EV:
    if e['type'] == 'tick': add(fx, bp(noise(0.05), 900, 2600) * np.exp(-t_(0.05) / 0.01), e['t'], 0.5, 0.2); add(fx, celesta(86, 0.6), e['t'], 0.1, 0.2)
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
music = mus * (1 - duck * (1 - db(-12))) * db(-5.5)   # owner, 2 Dec: voice clearly over the music (duck 12 dB)
fxs = fx * (1 - duck * (1 - db(-10)))
mix = music + fxs + vox
mix = np.stack([hp(mix[:, 0], 40), hp(mix[:, 1], 40)], 1); mix = mix / np.abs(mix).max() * db(-1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12); vk = vm > 0
print('mix written', round(N / SR, 2), 's; voice RMS', round(rms(vox[vk]), 1), '; music under voice', round(rms(music[vk]), 1), '; fx under voice', round(rms(fxs[vk]), 1))
