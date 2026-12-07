"""mixkit.py: shared pieces for the LynxFlow Opuscar mixes (week of 7 Dec 2026 onward).

Instruments are synthesized in numpy on top of the library's core/audio/sfx.py. `finish()` places the voice,
ducks music 12 dB under it, and sets the music gain so the voice sits `over` dB above the music (RMS while
speaking) — the owner's rule: voice clearly over the music, ~16-18 dB.
"""
import json, os, sys
import numpy as np, soundfile as sf
LIB = os.environ.get('LIB', '/root/lemo-opuscar')
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, bp, lp, hp, noise, add, compress, whoosh  # noqa: E402,F401

hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
db = lambda x: 10 ** (x / 20)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)


def load(here):
    E = json.load(open(os.path.join(here, 'events.json')))
    return E['ev'], E['dur'], int(E['dur'] * SR)


def buf(N): return np.zeros((N, 2), np.float32)
def env(x, a=0.002): n = min(len(x), int(a * SR)); x = x.copy(); x[:n] *= np.linspace(0, 1, n); return x
def sine(m, d, tau): tt = t_(d); return env(np.sin(2 * np.pi * hz(m) * tt) * np.exp(-tt / tau))
def marimba(m, d=0.8): tt = t_(d); f = hz(m); return env(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.28) + 0.3 * np.sin(2 * np.pi * f * 3.93 * tt) * np.exp(-tt / 0.04))
def glock(m, d=1.2): tt = t_(d); f = hz(m); return env(np.sin(2 * np.pi * f * tt) * np.exp(-tt / 0.5) + 0.4 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt / 0.12), 0.001)
def pizz(m, d=0.6): tt = t_(d); f = hz(m); return env(lp(sum(np.sin(2 * np.pi * f * k * tt) / k ** 1.3 * np.exp(-tt * (5 + 3 * k)) for k in range(1, 7)), 2200))
def ebass(m, d=0.4): tt = t_(d); f = hz(m); return env(lp(np.tanh(2.2 * np.sin(2 * np.pi * f * tt)) * np.exp(-tt / 0.25), 900))
def piano(m, d=1.0): tt = t_(d); f = hz(m); return env(sum(np.sin(2 * np.pi * f * k * tt) * (0.6 ** k) * np.exp(-tt * (2.5 + k)) for k in range(1, 6)), 0.002)
def pad(ms, d): tt = t_(d); x = sum(np.sin(2 * np.pi * hz(m) * tt + np.sin(2 * np.pi * 0.3 * tt)) for m in ms) / len(ms); a = np.minimum(1, np.minimum(tt / 0.4, (d - tt) / 0.6)); return lp(x * np.clip(a, 0, 1), 1800)
def kick(): tt = t_(0.3); return env(np.sin(2 * np.pi * (55 * (1 + 1.8 * np.exp(-tt / 0.03))) * tt) * np.exp(-tt / 0.09), 0.001)
def snare(): tt = t_(0.2); return env(bp(noise(0.2), 1200, 7000) * np.exp(-tt / 0.05) + 0.4 * np.sin(2 * np.pi * 190 * tt) * np.exp(-tt / 0.04), 0.001)
def hat(d=0.05): tt = t_(d); return bp(noise(d), 6000, 14000) * np.exp(-tt / 0.012)
def shaker(): tt = t_(0.08); return bp(noise(0.08), 5000, 11000) * np.exp(-tt / 0.02)
def click(): tt = t_(0.03); return bp(noise(0.03), 2000, 8000) * np.exp(-tt / 0.004)
def thump(): tt = t_(0.12); return env(np.sin(2 * np.pi * 90 * tt) * np.exp(-tt / 0.03), 0.001)
def blip(m): tt = t_(0.09); return env(np.sin(2 * np.pi * hz(m) * tt) * np.exp(-tt / 0.03), 0.001)
def bloop(m): tt = t_(0.16); f = hz(m) * (1 + 0.5 * np.exp(-tt / 0.02)); return env(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt / 0.05), 0.001)
def buzz(d=0.35): tt = t_(d); return env(lp(np.sign(np.sin(2 * np.pi * 110 * tt)) * 0.5 + np.sign(np.sin(2 * np.pi * 116 * tt)) * 0.5, 2500) * np.exp(-tt / 0.2))
def ding(m=88): return glock(m, 1.4)
def tick(): tt = t_(0.05); return bp(noise(0.05), 900, 2600) * np.exp(-tt / 0.01)
def stamp(): tt = t_(0.25); return env(lp(noise(0.25), 700) * np.exp(-tt / 0.05) + np.sin(2 * np.pi * 70 * tt) * np.exp(-tt / 0.05), 0.001)
def riser(d=0.8): tt = t_(d); return bp(noise(d), 800, 9000) * (tt / d) ** 2


def grid(mus, end, bpm, pattern, t0=0.0):
    """call pattern(mus, t, k) on every 16th from t0 to end"""
    s = 60 / bpm / 4; k = 0; t = t0
    while t < end: pattern(mus, t, k); t += s; k += 1


def lufs(x, tmp):
    """Integrated loudness (EBU R128) via ffmpeg."""
    import subprocess, re
    sf.write(tmp, x.astype(np.float32), SR)
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', tmp, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1])


def limit(x, ceil_db=-2.0, look=0.004, rel=0.12):
    """Look-ahead peak limiter: smooth gain (no clipping), peak detected on 4x oversampled audio."""
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    from scipy.signal import resample_poly
    up = np.abs(resample_poly(x, 4, 1, axis=0)).max(1).reshape(-1, 4).max(1)[:len(x)]
    up = np.maximum(up, np.abs(x).max(1)[:len(up)]); up = np.pad(up, (0, len(x) - len(up)), mode='edge')
    req = np.minimum(1.0, db(ceil_db) / np.maximum(up, 1e-9))
    L = max(1, int(look * SR))
    g = minimum_filter1d(req, 2 * L + 1)
    a = np.exp(-1 / (rel * SR)); gg = g.copy()            # release: gain rises back slowly
    for i in range(1, len(gg)):
        if gg[i] > gg[i - 1]: gg[i] = gg[i - 1] * a + gg[i] * (1 - a)
    gg = np.minimum(uniform_filter1d(gg, L), req)           # smooth the attack, never above what is needed
    return x * gg[:, None], 20 * np.log10(gg.min())


def master(mix, path, target=-14.0, ceil_db=-2.0):
    """Hand the mux a mix already at the target loudness with true peaks under the ceiling, so its loudnorm
    runs in linear mode (a plain gain). Otherwise loudnorm falls back to dynamic mode, whose own limiter
    audibly squashes loud words and hits (heard as clipping on W5/W8)."""
    tmp = path + '.tmp.wav'; x = mix.copy()
    for _ in range(4):
        x = x * db(target - lufs(x, tmp)); x, gr = limit(x, ceil_db)
        if abs(lufs(x, tmp) - target) < 0.15: break
    got = lufs(x, tmp); os.remove(tmp)
    print(f'master: {got:.1f} LUFS, peak limiter max {gr:.1f} dB')
    return x


def finish(here, mus, fx, N, over=17.0, take='vo/take1_tight.wav', offset=0.15, fx_duck=-8, out='out/mix.wav'):
    vox = buf(N); vm = np.zeros(N)
    y, sr = sf.read(os.path.join(here, take))
    if y.ndim > 1: y = y.mean(1)
    if sr != SR: y = np.interp(np.arange(int(len(y) * SR / sr)) * sr / SR, np.arange(len(y)), y)
    y = compress(y / np.abs(y).max() * 0.8, thr=0.25, ratio=2.5); y = y / np.abs(y).max() * 0.9
    add(vox, y, offset)
    for L in json.load(open(os.path.join(here, 'vo', 'timing.json'))).values():
        a = int(L['t'] * SR); vm[a:a + int((L['d'] + 0.1) * SR)] = 1
    blk = 48; o = np.zeros(N // blk + 1); v = 0.
    for i in range(len(o)):
        x = vm[i * blk:(i + 1) * blk].max() if i * blk < N else 0
        c = np.exp(-blk / (0.05 * SR)) if x > v else np.exp(-blk / (0.3 * SR)); v = x + (v - x) * c; o[i] = v
    duck = np.repeat(o, blk)[:N][:, None]
    music = mus * (1 - duck * (1 - db(-12)))
    vk = vm > 0
    g = rms(vox[vk]) - over - rms(music[vk]); music = music * db(g)
    fxs = fx * (1 - duck * (1 - db(fx_duck)))
    mix = music + fxs + vox
    mix = np.stack([hp(mix[:, 0], 40), hp(mix[:, 1], 40)], 1); mix = mix / np.abs(mix).max() * db(-1)
    os.makedirs(os.path.join(here, 'out'), exist_ok=True)
    mix = master(mix, os.path.join(here, out))
    sf.write(os.path.join(here, out), mix.astype(np.float32), SR)
    print('mix', round(N / SR, 2), 's; voice', round(rms(vox[vk]), 1), 'dB; music under voice', round(rms(music[vk]), 1),
          f'(voice +{rms(vox[vk]) - rms(music[vk]):.1f} dB); fx under voice', round(rms(fxs[vk]), 1))
