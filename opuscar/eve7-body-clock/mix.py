"""Monday sends the bill: Mid-century Cartoon sound palette, synthesized in numpy -> out/mix.wav.
A West-Coast cool-jazz combo (vibraphone chords and arpeggios, pizzicato walking bass, brushes, a flute line), a new vibraphone
chord per scene, paper swishes on the colour-block wipes, a damped rubber stamp for DUE, a slide whistle for the plane, a beat of
silence before the stamp, warm room tone with a mantel-clock tick. Music ducks ~8 dB under the voice; foley unducked.
Run: LIB=<library> $LIB/.venv/bin/python mix.py
"""
import json, os, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, bp, lp, hp, noise, add, compress, whoosh  # noqa: E402
EVJ = json.load(open(os.path.join(HERE, 'events.json'))); EV = EVJ['ev']; DUR = EVJ['dur']; N = int(DUR * SR)
T = {e['type']: e['t'] for e in EV}
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12); db = lambda x: 10 ** (x / 20); buf = lambda: np.zeros((N, 2), np.float32)
rng = np.random.default_rng(12)
def env(x, a=0.004): n = min(len(x), int(a * SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, n); return x
def vibes(m, d=1.8): tt = t_(d); f = hz(m); return env((np.sin(2 * np.pi * f * tt) + 0.2 * np.sin(2 * np.pi * f * 4 * tt) * np.exp(-tt / 0.2)) * np.exp(-tt / 1.0) * (1 + 0.25 * np.sin(2 * np.pi * 5.5 * tt)))
def pizz(m, d=0.45): tt = t_(d); f = hz(m); return env(lp(sum(np.sin(2 * np.pi * f * k * tt) / k ** 1.3 * np.exp(-tt * (6 + 3 * k)) for k in range(1, 6)), 1500))
def brush(d=0.18): tt = t_(d); return bp(noise(d), 2500, 9000) * np.exp(-tt / 0.07)
def flute(m, d=0.5): tt = t_(d); f = hz(m) * (1 + 0.004 * np.sin(2 * np.pi * 5 * tt)); return (np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.04 * bp(noise(d), 1000, 4000)) * np.minimum(1, tt / 0.06) * np.exp(-tt / 0.45)
mus, fx = buf(), buf()
B = 60 / 132                                                  # swung eighths at 132 BPM
SCENES = [(0.0, [62, 65, 69, 72]), (T['clock'], [60, 64, 67, 71]), (T['screen'], [57, 60, 64, 67]), (T['week'], [65, 69, 72, 76]), (T['steady'], [62, 66, 69, 74]), (T['end'], [60, 64, 67, 72])]
for i, (t0, ch) in enumerate(SCENES):
    t1 = SCENES[i + 1][0] if i + 1 < len(SCENES) else DUR - 0.8
    for j, m in enumerate(ch): add(mus, vibes(m + 12, 2.2), t0 + 0.03 * j, 0.1, -0.3 + 0.2 * j)   # a new chord per scene
    t = t0; k = 0
    while t < t1 - 0.05:
        if t0 <= T['bill'] + 1.3 <= t1 and T['bill'] + 0.95 <= t < T['bill'] + 1.3: t += B; k += 1; continue   # a beat of silence before the stamp
        add(mus, pizz(ch[[0, 2, 1, 3][k % 4]] - 24), t, 0.4, -0.05)
        add(fx, brush(), t + (B * 0.62 if k % 2 else 0), 0.05, 0.3)
        if k % 2 == 1: add(mus, vibes(ch[(k // 2) % 4] + 24, 0.8), t + B * 0.62, 0.05, 0.25)
        if i in (0, 3) and k % 8 == 2: add(mus, flute(ch[3] + 12, 0.6), t, 0.07, -0.2); add(mus, flute(ch[2] + 12, 0.5), t + B * 0.62, 0.06, -0.2)
        t += B; k += 1
add(mus, vibes(72, 3.0), DUR - 3.0, 0.12, 0); add(mus, vibes(79, 3.0), DUR - 2.9, 0.1, 0.2)
# foley: paper swishes on the wipes, the stamp, the slide whistle, pops for tags
for k in ('clock', 'screen', 'week', 'steady', 'end'): add(fx, lp(noise(0.4), 2500) * np.sin(np.pi * t_(0.4) / 0.4) ** 2 * 0.16, T[k] - 0.38, 1.0, 0.3)
tt = t_(0.2); add(fx, lp(noise(0.2), 700) * np.exp(-tt / 0.04) * 1.2 + np.sin(2 * np.pi * 90 * tt) * np.exp(-tt / 0.05), T['bill'] + 1.3, 0.5, 0.2)
tt = t_(1.2); f = 700 * 2 ** (tt / 1.2 * 1.2); add(fx, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.minimum(1, tt / 0.1) * np.minimum(1, (1.2 - tt) / 0.2) * 0.05, T['plane'], 1.0, 0.4)
for k in ('sun', 'later', 'morning'): add(fx, np.sin(2 * np.pi * 1400 * t_(0.08)) * np.exp(-t_(0.08) / 0.02) * 0.06, T[k], 1.0, 0.2)
# room tone and a mantel-clock tick
rt = lp(noise(DUR), 300); add(fx, rt / (np.sqrt(np.mean(rt ** 2)) + 1e-9) * 0.004, 0, 1.0)
for t in np.arange(0.5, DUR, 1.0): add(fx, bp(noise(0.02), 2000, 6000) * np.exp(-t_(0.02) / 0.004) * 0.025, t, 1.0, -0.4)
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
music = mus * (1 - duck * (1 - db(-8))) * db(-3)
mix = music + fx + vox
mix = np.stack([hp(mix[:, 0], 40), hp(mix[:, 1], 40)], 1); mix = mix / np.abs(mix).max() * db(-1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12); vk = vm > 0
print('mix written', round(N / SR, 2), 's; voice RMS', round(rms(vox[vk]), 1), '; music under voice', round(rms(music[vk]), 1), '; fx under voice', round(rms(fx[vk]), 1))
