"""Your devices don't talk — score, sound design and mix, all synthesized (no samples) → out/mix.wav (48 kHz stereo).
Key B-flat, tuned to the 60 Hz mains hum. The rule the ear follows (Circuit Board style): a gated tremolo tone = a
device on its own; a steady tone = connected. Three devices tremolo in three clashing keys; when the hub conducts
they resolve into one steady B-flat chord. Relay clicks for arrivals, one red buzz for "zero answers".
Voice instrument functions adapted from the Lemo-Opuscar Circuit Board demo. Reads events.json (window.EV).
Run: LIB=<library> $LIB/.venv/bin/python mix.py
"""
import json, os, sys
import numpy as np, soundfile as sf
from scipy.signal import sawtooth
from scipy.ndimage import uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
import sfx  # noqa: E402
from sfx import SR, t_, bp, lp, hp, noise, add, compress, whoosh  # noqa: E402

EV = json.load(open(os.path.join(HERE, 'events.json')))['ev']
DUR = 20.5; N = int(DUR * SR)
hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
db = lambda x: 10 ** (x / 20)
buf = lambda: np.zeros((N, 2), np.float32)
evs = lambda ty: [e for e in EV if e['type'] == ty]
first = lambda ty: evs(ty)[0]['t']
def tone(m, d, bright=0.3):
    tt = t_(d); f = hz(m); return lp(np.sin(2 * np.pi * f * tt) * 0.8 + sawtooth(2 * np.pi * f * tt) * bright, min(9000, f * 6))
def gate(x, rate, depth=0.85, ph=0.0):
    tt = np.arange(len(x)) / SR; g = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * rate * tt + ph)); g = uniform_filter1d(g, int(0.006 * SR)); return x * (1 - depth + depth * g)
def env(x, a=0.05, r=0.3):
    n = len(x); ia, ir = min(n, int(a * SR)), min(n, int(r * SR)); x = x.copy()
    if ia: x[:ia] *= np.linspace(0, 1, ia)
    if ir: x[-ir:] *= np.linspace(1, 0, ir)
    return x
def bell(m, d=1.6, ratio=3.5, idx=1.8):
    tt = t_(d); f = hz(m); I = idx * np.exp(-tt / 0.3); return np.sin(2 * np.pi * f * tt + I * np.sin(2 * np.pi * f * ratio * tt)) * np.exp(-tt / 0.6) * np.minimum(1, tt / 0.002)
def glock(m, d=1.0):
    tt = t_(d); f = hz(m); return (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt / 0.08)) * np.exp(-tt / 0.45) * np.minimum(1, tt / 0.001)
def relay(p=1.0):
    x = np.zeros(int(0.06 * SR)); c = sfx.click(1.3 * p, 1.0); x[:len(c)] += c[:len(x)]; c2 = sfx.click(1.0 * p, 0.6); s = int(0.011 * SR); x[s:s + len(c2)] += c2[:len(x) - s]; return x
def kick():
    d = 0.4; tt = t_(d); f = 46 + 70 * np.exp(-tt / 0.03); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.17)
def tick(v=1.0): d = 0.03; tt = t_(d); return bp(noise(d), 5000, 11000) * np.exp(-tt / 0.0025) * v
def pad(ms, d, att=0.8, rel=1.2, cut=1800):
    tt = t_(d); x = np.zeros_like(tt); rng = np.random.default_rng(3)
    for m in ms:
        for c in (-6, 0, 6): x += sawtooth(2 * np.pi * hz(m) * 2 ** (c / 1200) * tt + rng.random() * 6)
    e = np.minimum(1, tt / att) * np.minimum(1, np.maximum(0, d - tt) / rel); return lp(lp(x / (3 * len(ms)), cut), cut) * e
def hum(d, v=1.0):
    tt = t_(d); f = 60.0; return (0.6 * np.sin(2 * np.pi * f * tt) + 0.45 * np.sin(4 * np.pi * f * tt) + 0.25 * np.sin(6 * np.pi * f * tt)) * v
def plot(d, v=1.0):                                 # silkscreen plotting: a faint scratch of grains
    tt = t_(d); n = bp(noise(d), 3000, 9000); g = (np.random.default_rng(int(d * 1000)).random(len(tt)) < 0.004).astype(float); g = uniform_filter1d(g, 60) * 40
    return env(n * np.clip(g, 0, 1) * v, 0.01, 0.05)

mus, fx, amb = buf(), buf(), buf()
T_HUB, T_COND, T_RIDE = first('hub'), first('conduct'), first('ride')
# ── devices on their own: three tremolo tones in clashing keys (B♭, E, A♭), gated at different rates ──
DEV = {'watch': (58, 5.2, -0.5), 'cuff': (64, 6.7, 0.5), 'scale': (56, 4.1, 0.0)}
for e in evs('device'):
    m, rate, pan = DEV[e['k']]; d = T_COND - e['t']
    x = gate(tone(m, d, 0.25), rate, 0.8) * np.minimum(1, t_(d) / 0.08)
    x *= np.clip((T_HUB + 1.2 - (e['t'] + t_(d))) / 1.2, 0.18, 1)          # fade under the hub's chord
    add(mus, env(x, 0.03, 0.4), e['t'], 0.16, pan); add(fx, relay(1.0), e['t'], 0.5, pan)
# the hum of the board from the rise, a soft bed
add(amb, env(hum(DUR - 2.6, 1.0), 0.8, 1.0), 2.6, db(-34))
# zero answers: the one red buzz, then a beat of near-silence
f0 = first('fault'); d = 0.5; tt = t_(d); bz = gate(sawtooth(2 * np.pi * 116.5 * tt) * np.exp(-tt / 0.35), 30, 0.9)
add(fx, lp(bz, 2200), f0, 0.32)
# the hub: the tones converge into one chord (B♭ add9), then become steady (connected)
add(mus, pad([46, 53, 58, 60, 62], DUR - T_HUB, att=1.6, rel=1.5, cut=1500), T_HUB, 0.34)
add(mus, env(tone(34, DUR - T_COND, 0.1), 0.4, 1.2), T_COND, 0.25)       # steady low tone: direct, one way
add(mus, bell(70, 2.0), T_COND, 0.22); add(fx, sfx.thump(0.6, 58), T_COND, 0.4)
for e in evs('stream'): add(fx, whoosh(max(0.25, e['d']), 0.08), e['t'], 1.0, 0.2)
for e in evs('arrive'): add(fx, relay(1.1), e['t'], 0.55, 0.1); add(mus, glock({'cuff': 77, 'watch': 74, 'scale': 70, 'new': 82}[e['k']], 0.8), e['t'], 0.12)
# kick + 16th ticks from the hub, out for the new-device pan, back for the ride
B = 0.5
for k in range(int((DUR - T_COND) / B)):
    t0 = T_COND + k * B
    if 10.3 <= t0 < 12.9 and k % 2: continue
    if t0 > 19.0: break
    add(mus, kick(), t0, 0.32 if k % 2 == 0 else 0.18)
    for j in range(4): add(mus, tick(0.5 if j % 2 else 0.3), t0 + j * B / 4, 0.25, 0.3)
for e in evs('day'): add(mus, glock([70, 72, 74, 77, 79, 82, 84][e['i']], 0.7), e['t'], 0.09, -0.6 + 0.2 * e['i'])
for e in evs('ridday'): add(mus, glock([70, 72, 74, 77, 79, 82, 84][e['i']], 0.9), e['t'], 0.14, -0.6 + 0.2 * e['i'])
for ty, g in (('pan', 0.1), ('whip', 0.16), ('ride', 0.12), ('pullout', 0.12)):
    for e in evs(ty): add(fx, whoosh(0.5, g), e['t'], 1.0)
for e in evs('plot'): add(fx, plot(max(0.2, e['d']), 0.5 if e['big'] else 0.3), e['t'], 1.0, 0.15)
st = first('stick'); add(fx, sfx.thump(0.5, 90), st, 0.5); add(fx, bp(noise(0.08), 400, 3000) * np.exp(-t_(0.08) / 0.015), st, 0.3); add(mus, bell(82, 2.4), st + 0.05, 0.2)
# room through a wall (low-passed), very low
add(amb, env(lp(noise(DUR), 300), 0.5, 1.0), 0, db(-44))

# ── voice + duck (Circuit Board mix: voice leads, bed 15–18 dB under it) ──
# one continuous ElevenLabs take (vo/take1_edit.wav, checked with opuscar/tools/vo_critique.py), placed at 0.15 s
vox = buf(); vm = np.zeros(N)
y, sr = sf.read(os.path.join(HERE, 'vo', 'take1_edit.wav'))
if y.ndim > 1: y = y.mean(1)
if sr != SR: y = np.interp(np.arange(int(len(y) * SR / sr)) * sr / SR, np.arange(len(y)), y)
y = compress(y / np.abs(y).max() * .8, thr=.25, ratio=2.5); y = y / np.abs(y).max() * .9
add(vox, y, 0.15)
for L in json.load(open(os.path.join(HERE, 'vo', 'timing.json'))).values(): a = int(L['t'] * SR); vm[a:a + int((L['d'] + 0.1) * SR)] = 1
blk = 48; o = np.zeros(N // blk + 1); v = 0.
for i in range(len(o)):
    x = vm[i * blk:(i + 1) * blk].max() if i * blk < N else 0
    c = np.exp(-blk / (.05 * SR)) if x > v else np.exp(-blk / (.3 * SR)); v = x + (v - x) * c; o[i] = v
duck = np.repeat(o, blk)[:N][:, None]
bed = (mus + amb) * (1 - duck * (1 - db(-9))) * db(-4)
fxd = fx * (1 - duck * (1 - db(-6)))
mix = hp_ = bed + fxd + vox
mix = np.stack([hp(mix[:, 0], 55), hp(mix[:, 1], 55)], 1)
mix = mix / np.abs(mix).max() * db(-1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
vmk = vm > 0
print('mix written; voice RMS', round(rms(vox[vmk]), 1), '; bed under voice', round(rms(bed[vmk]), 1), '; fx under voice', round(rms(fxd[vmk]), 1))
