"""Three things to bring to every appointment (midday advocacy 6): chalk foley + a sparse plucked score + the ElevenLabs take -> out/mix.wav.
Chalkboard sound palette from eve1-bp-numbers, synthesized in numpy. The score enters after the hook line and resolves on the pull-back;
a firm chalk tap on each tick. Music ducked 12 dB under the voice (owner, 2 Dec: the voice clearly over the music).
Run: LIB=<library> $LIB/.venv/bin/python mix.py
"""
import json, os, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, bp, lp, hp, noise, add, compress, whoosh  # noqa: E402

EVJ = json.load(open(os.path.join(HERE, 'events.json'))); EV = EVJ['ev']; DUR = EVJ['dur']; N = int(DUR * SR)
first = lambda k: next(e['t'] for e in EV if e['type'] == 'cue' and e['name'] == k)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
db = lambda x: 10 ** (x / 20)
buf = lambda: np.zeros((N, 2), np.float32)
rng = np.random.default_rng(3)
def env(x, a=0.003): n = min(len(x), int(a * SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, n); return x

def nylon(m, d=1.8):
    tt = t_(d); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * tt) / k ** 1.5 * np.exp(-tt * (1.6 + 1.1 * k)) for k in range(1, 9))
    return env(lp(x + bp(noise(d), 800, 3000) * np.exp(-tt / 0.006) * 0.4, 3800), 0.002)
def marimba(m, d=0.9):
    tt = t_(d); f = hz(m)
    return env(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.3) + 0.3 * np.sin(2 * np.pi * f * 3.93 * tt) * np.exp(-tt / 0.05))
def pizz(m, d=0.7):
    tt = t_(d); f = hz(m); x = sum(np.sin(2 * np.pi * f * k * tt) / k ** 1.3 * np.exp(-tt * (5 + 3 * k)) for k in range(1, 7))
    return env(lp(x, 2400))
def thump(f, d=0.28):
    tt = t_(d); return env(np.sin(2 * np.pi * (f * (1 + 0.6 * np.exp(-tt / 0.03))) * tt) * np.exp(-tt / 0.07), 0.002)

mus, fx = buf(), buf()
# ---------- score: enters after the wipe ("here's the short version"), C major, two notes a second
CHORDS = [[48, 55, 60, 64], [45, 52, 57, 60], [41, 48, 53, 57], [43, 50, 55, 59]]   # C  Am  F  G
t0 = first('one') - 0.1; B = 0.5; k = 0; t = t0; end_music = DUR - 0.3
while t < first('again') + 0.6:
    ch = CHORDS[(k // 8) % 4]
    if k % 8 == 0: add(mus, pizz(ch[0] - 12), t, 0.45, -0.1)
    if k % 2 == 0: add(mus, nylon(ch[1 + (k // 2) % 3] + 12, 1.4), t, 0.2, 0.15)
    if k % 4 == 3: add(mus, marimba(ch[3] + 12), t, 0.14, 0.3)
    t += B; k += 1
# the pull-back and end card: a rolled C chord on nylon, marimba motif
P = first('again') + 0.6
for j, m in enumerate([48, 55, 60, 64, 67, 72]): add(mus, nylon(m, 2.6), P + 0.06 * j, 0.24, -0.3 + 0.12 * j)
for j, m in enumerate([76, 74, 72, 79]): add(mus, marimba(m, 1.2), P + 1.6 + 0.5 * j, 0.16, 0.25)
for j, m in enumerate([48, 55, 64, 72]): add(mus, nylon(m, 3.0), DUR - 2.8 + 0.05 * j, 0.2, -0.2 + 0.13 * j)

# ---------- chalk foley from every stroke
def chalk(d, bright, v):
    tt = t_(d); n = bp(noise(d), 1300 * bright, 6500)
    g = np.abs(bp(noise(d), 18, 70)); g = g / (g.max() + 1e-9)            # the chalk's grain: bursty, uneven
    g = 0.35 + 0.65 * g ** 1.6
    x = n * g * np.minimum(1, tt / 0.012) * np.minimum(1, (d - tt) / 0.025)
    if rng.random() < 0.08 and d > 0.12:                                   # a rare squeak
        f = 2200 + rng.random() * 900; x = x + 0.25 * np.sin(2 * np.pi * f * tt) * np.exp(-((tt - d / 2) / (d / 4)) ** 2)
    tap = bp(noise(0.02), 900, 4000) * np.exp(-t_(0.02) / 0.004) * 1.6        # the chalk landing
    x[:len(tap)] += tap
    return x * v
for e in EV:
    if e['type'] != 'chalk': continue
    d = max(0.05, min(1.3, e['d'])); L = max(20, e['len'])
    v = 0.05 + 0.05 * min(1, L / 500)
    bright = 0.8 if e['color'] == 'orange' else (1.1 if e['color'] == 'kid' else 1.0)
    add(fx, chalk(d, bright, v * (0.8 if e['color'] == 'orange' else 1)), e['t'], 1.0, e['pan'])
# a firm tap on each tick, the pull-back air
for e in EV:
    if e['type'] == 'tick': add(fx, bp(noise(0.03), 700, 3500) * np.exp(-t_(0.03) / 0.007) * 0.6, e['t'], 1.0, 0.3)
add(fx, whoosh(0.9, 0.05), P - 0.1, 1.0)

# ---------- voice + mix
vox = buf(); vm = np.zeros(N)
y, sr = sf.read(os.path.join(HERE, 'vo', 'take1_edit.wav'))
if y.ndim > 1: y = y.mean(1)
if sr != SR: y = np.interp(np.arange(int(len(y) * SR / sr)) * sr / SR, np.arange(len(y)), y)
y = compress(y / np.abs(y).max() * 0.8, thr=0.25, ratio=2.5); y = y / np.abs(y).max() * 0.9
add(vox, y, 0.15)                                             # the take sits at 0.15 s (timing.json is in film time)
for L_ in json.load(open(os.path.join(HERE, 'vo', 'timing.json'))).values(): a = int(L_['t'] * SR); vm[a:a + int((L_['d'] + 0.1) * SR)] = 1
blk = 48; o = np.zeros(N // blk + 1); v = 0.
for i in range(len(o)):
    x = vm[i * blk:(i + 1) * blk].max() if i * blk < N else 0
    c = np.exp(-blk / (0.05 * SR)) if x > v else np.exp(-blk / (0.3 * SR)); v = x + (v - x) * c; o[i] = v
duck = np.repeat(o, blk)[:N][:, None]
music = mus * (1 - duck * (1 - db(-12))) * db(-1.5)   # owner, 2 Dec: voice clearly over the music (duck 12 dB)
fxs = fx * (1 - duck * (1 - db(-12)))
mix = music + fxs + vox
mix = np.stack([hp(mix[:, 0], 50), hp(mix[:, 1], 50)], 1); mix = mix / np.abs(mix).max() * db(-1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12); vk = vm > 0
print('mix written', round(N / SR, 2), 's; voice RMS', round(rms(vox[vk]), 1), '; music under voice', round(rms(music[vk]), 1), '; chalk under voice', round(rms(fxs[vk]), 1))
