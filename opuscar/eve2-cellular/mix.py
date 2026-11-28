"""How your reading travels: Transit Map sound palette, synthesized in numpy -> out/mix.wav (48 kHz stereo).
Tuned percussion for drawing and stops (a pluck per stop, a pop + low thump when an interchange lands), a two-note station
chime as the motif (vibraphone + glockenspiel), a felt-tip glide under every drawing tip, an ink stamp for "not needed",
soft rail clicks for the white capsules, and an ostinato that adds one voice per line. Ducked under the ElevenLabs take.
Run: LIB=<library> $LIB/.venv/bin/python mix.py
"""
import json, os, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, bp, lp, hp, noise, add, compress, whoosh  # noqa: E402

EVJ = json.load(open(os.path.join(HERE, 'events.json'))); EV = EVJ['ev']; DUR = EVJ['dur']; N = int(DUR * SR)
CUE = {}
for e in EV:
    if e['type'] not in ('stop', 'x', 'drop', 'depart', 'minor', 'vo'): CUE.setdefault(e['type'], []).append(e['t'])
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
db = lambda x: 10 ** (x / 20)
buf = lambda: np.zeros((N, 2), np.float32)
rng = np.random.default_rng(4)
def env(x, a=0.003): n = min(len(x), int(a * SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, n); return x
def marimba(m, d=0.9):
    tt = t_(d); f = hz(m); return env(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.3) + 0.3 * np.sin(2 * np.pi * f * 3.93 * tt) * np.exp(-tt / 0.05))
def glock(m, d=1.4):
    tt = t_(d); f = hz(m); return env(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.5) + 0.3 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt / 0.09), 0.001)
def vibes(m, d=2.4):
    tt = t_(d); f = hz(m); return env((np.sin(2 * np.pi * f * tt) + 0.2 * np.sin(2 * np.pi * f * 4 * tt) * np.exp(-tt / 0.2)) * np.exp(-tt / 1.2) * (1 + 0.22 * np.sin(2 * np.pi * 5 * tt)))
def pizz(m, d=0.6):
    tt = t_(d); f = hz(m); return env(lp(sum(np.sin(2 * np.pi * f * k * tt) / k ** 1.3 * np.exp(-tt * (5 + 3 * k)) for k in range(1, 7)), 2400))
def flute(m, d=0.3):
    tt = t_(d); f = hz(m); a = np.minimum(1, tt / 0.03) * np.exp(-tt / 0.18)
    return (np.sin(2 * np.pi * f * tt) + 0.15 * np.sin(4 * np.pi * f * tt) + 0.05 * bp(noise(d), f, f * 3)) * a
def xylo(m, d=0.4):
    tt = t_(d); f = hz(m); return env(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.09) + 0.4 * np.sin(2 * np.pi * f * 3 * tt) * np.exp(-tt / 0.03))
def thump(f=55, d=0.4):
    tt = t_(d); return env(np.sin(2 * np.pi * f * (1 + 0.8 * np.exp(-tt / 0.03)) * tt) * np.exp(-tt / 0.12), 0.002)
def chime(t, g=0.3, pan=0.0):
    add(mus, vibes(81, 2.4), t, g, pan); add(mus, vibes(78, 2.4), t + 0.34, g, pan)       # A5 -> F#5
    add(mus, glock(93), t, g * 0.5, pan); add(mus, glock(90), t + 0.34, g * 0.5, pan)

mus, fx = buf(), buf()
B = 0.5                                                   # 120 BPM, D major (D-Bm-G-A)
CH = [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]]
chime(0.2, 0.26)
# the hook's printed lines and the stamps
for t in CUE.get('print', []): add(fx, bp(noise(0.12), 2500, 7000) * np.exp(-t_(0.12) / 0.05) * 0.12, t, 1.0, -0.3)
for t in CUE.get('stamp', []):
    add(fx, thump(90, 0.25), t, 0.7, 0.2); add(fx, bp(noise(0.05), 600, 2500) * np.exp(-t_(0.05) / 0.012) * 0.6, t, 1.0, 0.2)
# pulse from the rise: marimba in eighths, pizz on beats; voices join line by line
depart = {e['line']: e['t'] for e in EV if e['type'] == 'depart'}
t = CUE['rise'][0]; k = 0
while t < DUR - 2.6:
    ch = CH[(k // 8) % 4]
    add(mus, marimba(ch[1 + k % 3] + 12), t, 0.12, 0.25)
    if k % 2 == 0: add(mus, pizz(ch[0] - 12), t, 0.3, -0.1)
    if t >= depart.get('R', 1e9) and k % 4 == 1: add(mus, flute(ch[3] + 12, 0.35), t, 0.08, -0.25)
    if t >= depart.get('Y', 1e9) and k % 2 == 1: add(mus, xylo(ch[2] + 24), t, 0.07, 0.35)
    if t >= depart.get('F', 1e9) and k % 4 == 3: add(mus, glock(ch[1] + 24, 0.8), t, 0.06, -0.35)
    t += B; k += 1
chime(CUE['arrive'][0] + 0.05, 0.22, 0.1)
chime(CUE['end'][0] + 0.2, 0.3)
for j, m in enumerate([50, 57, 62, 66, 69, 74]): add(mus, vibes(m, 3.0), DUR - 2.4 + 0.04 * j, 0.12, -0.3 + 0.12 * j)
# stops, interchanges, minor stops
for e in EV:
    if e['type'] == 'stop': add(fx, xylo(86 if e.get('tier', 3) <= 2 else 81, 0.5), e['t'], 0.16, e.get('pan', 0) * 0.6)
    elif e['type'] == 'minor': add(fx, xylo(88, 0.3), e['t'], 0.05, e.get('pan', 0) * 0.6)
    elif e['type'] in ('x', 'drop'):
        if e['type'] == 'drop':
            tt = t_(0.42); add(fx, np.sin(2 * np.pi * np.cumsum(1800 * np.exp(-tt * 3.2) + 300) / SR) * 0.05 * np.minimum(1, tt / 0.05), e['t'] - 0.42, 1.0, 0)
        add(fx, thump(50, 0.5), e['t'], 0.9, 0); add(fx, bp(noise(0.04), 400, 3000) * np.exp(-t_(0.04) / 0.01) * 0.4, e['t'], 1.0, 0)
# felt-tip glide under every drawing tip
for e in EV:
    if e['type'] != 'depart': continue
    d = max(0.2, e['t1'] - e['t']); tt = t_(d); g = bp(noise(d), 1500, 5000) * (0.6 + 0.4 * np.abs(bp(noise(d), 3, 12)) * 4)
    add(fx, g * np.minimum(1, tt / 0.1) * np.minimum(1, (d - tt) / 0.15) * 0.025, e['t'], 1.0, e.get('pan', 0) * 0.5)
# soft clicks for the capsules on finished track, and the camera moves
for t in np.arange(7.2, DUR - 1, 0.37): add(fx, bp(noise(0.02), 2000, 6000) * np.exp(-t_(0.02) / 0.004) * 0.03, t, 1.0, rng.uniform(-0.5, 0.5))
for k in ('rise', 'wide', 'end'):
    for t in CUE.get(k, []): add(fx, whoosh(1.0, 0.04), t - 0.1, 1.0)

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
music = mus * (1 - duck * (1 - db(-8))) * db(-4)
fxs = fx * (1 - duck * (1 - db(-8)))
mix = music + fxs + vox
mix = np.stack([hp(mix[:, 0], 45), hp(mix[:, 1], 45)], 1); mix = mix / np.abs(mix).max() * db(-1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12); vk = vm > 0
print('mix written', round(N / SR, 2), 's; voice RMS', round(rms(vox[vk]), 1), '; music under voice', round(rms(music[vk]), 1), '; fx under voice', round(rms(fxs[vk]), 1))
