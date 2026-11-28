"""The evening dose — score + foley + ambience + narration, all synthesized with numpy (no samples) → out/mix.wav.
160 BPM, E minor: a quiet anime-rock cue under the voice (palm-muted power chords, bass, kit), the clock tick as percussion,
a freeze and true silence before the phone, a brighter drop, keys-only under the doctor line, one last hit.
Instrument voices adapted from the Lemo-Opuscar Manga Panels demo score. Foley reads events.json (window.EV).
Run: LIB=<library> $LIB/.venv/bin/python mix.py
"""
import os, sys, json
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.environ['LIB']
sys.path.insert(0, os.path.join(LIB, 'core', 'audio'))
from sfx import SR, t_, env_exp, bp, lp, hp, noise, norm, add, compress, whoosh, thump, heartbeat

EV = json.load(open(os.path.join(HERE, 'events.json')))['ev']
B = 60 / 160
# the score is written on the picture's 160 BPM grid; warp.json maps it onto the film (the ElevenLabs take)
WJ = json.load(open(os.path.join(HERE, 'warp.json'))); WP = WJ['pts']
def unwarp(t):
    for a, b in zip(WP, WP[1:]):
        if t <= b[1]: return a[0] + (b[0] - a[0]) * (t - a[1]) / ((b[1] - a[1]) or 1)
    return WP[-1][0]
DUR = WJ['film_dur']; N = int((DUR + .4) * SR)
Bt = lambda n: unwarp(n * B)
mus = np.zeros((N, 2)); drm = np.zeros((N, 2)); fx = np.zeros((N, 2)); amb = np.zeros((N, 2)); vox = np.zeros((N, 2))
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
db = lambda x: 10 ** (x / 20)
def A(buf, x, t, g=1., p=0.): add(buf, x, t, g, p)

# ── drums ──
def kick(v=1.):
    d = .35; tt = t_(d); f = 50 + 150 * np.exp(-tt / .025)
    return np.tanh((np.sin(2 * np.pi * np.cumsum(f) / SR) * env_exp(d, .1) + hp(noise(d), 2500) * env_exp(d, .004) * .6) * 2.2) * v
def snare(v=1.):
    d = .26; tt = t_(d)
    body = np.sin(2 * np.pi * np.cumsum(200 + 60 * np.exp(-tt / .01)) / SR) * env_exp(d, .045)
    return norm(np.tanh((body * .7 + bp(noise(d), 1500, 9500) * env_exp(d, .06)) * 1.7)) * v
def hat(v=1., d=.045): return norm(hp(noise(d), 8500) * env_exp(d, d / 4)) * v
def crash(v=1., d=2.2): return norm(hp(noise(d), 3800) * env_exp(d, .6) + bp(noise(d), 5000, 11000) * env_exp(d, .22) * .5) * v
def tick(hi=True, v=1.):     # the clock: a dry wooden tick / tock (also the hi-hat of the cue)
    d = .06; tt = t_(d); f = 3100 if hi else 2300
    return (np.sin(2 * np.pi * f * tt) * env_exp(d, .006) + bp(noise(d), 2000, 7000) * env_exp(d, .003) * .8) * v
# ── pitched ──
def saw(f, d, det=0.): ph = (t_(d) * f * (1 + det)) % 1; return 2 * ph - 1
def power(root, d, v=1., mute=False):
    tt = t_(d); x = sum(saw(mtof(n), d, dt) for n in (root, root + 7, root + 12) for dt in (-.004, .005))
    x = lp(np.tanh(x * 3.0), 1100 if mute else 3200, 2)
    e = np.minimum(1, tt / .002) * np.exp(-tt / .06) if mute else np.minimum(1, tt / .004) * (np.exp(-tt / .45) * .55 + .45)
    return x * e * np.minimum(1, (d - tt) / .02) * v
def bass(n, d, v=1.):
    tt = t_(d); f = mtof(n)
    x = lp(np.tanh((saw(f, d) * .6 + np.sign(np.sin(2 * np.pi * f * tt)) * .4) * 1.6), 1000)
    return x * np.minimum(1, tt / .003) * np.exp(-tt / (d * .9 + .05)) * np.minimum(1, (d - tt) / .015) * v
def lead(n, d, v=1.):
    tt = t_(d); f = mtof(n) * (1 + .007 * np.sin(2 * np.pi * 5.5 * tt) * np.minimum(1, tt / .15)); ph = np.cumsum(f) / SR
    x = lp(np.sign(np.sin(2 * np.pi * ph)) * .45 + (2 * (ph % 1) - 1) * .45, 3600)
    return x * np.minimum(1, tt / .008) * (np.exp(-tt / .5) * .35 + .65) * np.minimum(1, (d - tt) / .03) * v
def keys(ns, d, v=1.):       # soft electric-piano-ish chord for the calm panel
    tt = t_(d); x = sum(np.sin(2 * np.pi * mtof(n) * tt) + .3 * np.sin(4 * np.pi * mtof(n) * tt) * np.exp(-tt / .3) for n in ns)
    return x / len(ns) * np.minimum(1, tt / .01) * np.exp(-tt / 1.4) * np.minimum(1, (d - tt) / .1) * v

E, G, Am, C, D, Bn = 40, 43, 45, 48, 50, 47
# 0–8: the clock alone (b0–3), then a soft low E under the couch panel
for i in range(8): A(drm, tick(i % 2 == 0), Bt(i), .22 if i < 3 else .3, -.25 if i % 2 == 0 else .25)
A(mus, bass(E - 12, Bt(5)), Bt(3), .35)
# 8–22: quiet cue: palm-muted eighths, bass, kick/snare, ticks as the hats
prog = [E, E, C, D, E, E, Am, Bn]
for bar in range(2, 6):                            # bars 2–5 = beats 8–24 (stop at 22)
    for k in range(8):
        beat = bar * 4 + k / 2
        if beat >= 22: break
        n = prog[(bar - 2) * 2 + (k >= 4)]
        A(mus, power(n, B / 2 * .9, mute=(k % 4 != 0)), Bt(beat), .3 if k % 4 else .36)
        A(mus, bass(n - 12, B / 2 * .9), Bt(beat), .4)
        A(drm, tick(k % 2 == 0, .6), Bt(beat), .35, .2 if k % 2 else -.2)
    for bb in (0, 1.5, 2.5):
        if bar * 4 + bb < 22: A(drm, kick(.8), Bt(bar * 4 + bb), .75)
    for bb in (1, 3):
        if bar * 4 + bb < 22: A(drm, snare(.6), Bt(bar * 4 + bb), .5)
# 22–25: the realisation: held chord + heartbeat, snare build, then everything freezes at 24; true silence 25–26
A(mus, power(C, Bt(2)), Bt(22), .3); A(mus, bass(C - 12, Bt(2)), Bt(22), .35)
for k in range(8): A(drm, snare(.25 + .08 * k), Bt(23 + k / 8), .5)
# 26–33: the drop (ducked under the voice): open chords on the beat, four-on-the-floor
drop = [G, D, E, C, G, D, C]
A(drm, crash(.8), Bt(26), .55)
for i, n in enumerate(drop):
    s = 26 + i
    A(mus, power(n, B * .95), Bt(s), .32); A(mus, bass(n - 12, B * .95), Bt(s), .42)
    A(drm, kick(.9), Bt(s), .8); A(drm, tick(True, .5), Bt(s + .5), .3, .2)
    if i % 2: A(drm, snare(.7), Bt(s), .5)
# 33–37: dinner: a bright lead phrase over the chords
for i, n in enumerate([C, D, G, G]):
    s = 33 + i; A(mus, power(n, B * .95), Bt(s), .26); A(mus, bass(n - 12, B * .95), Bt(s), .38); A(drm, kick(.7), Bt(s), .6)
for b0, n, d in [(33, 71, .5), (33.5, 74, .5), (34, 76, 1), (35, 79, .5), (35.5, 78, .5), (36, 79, 1)]: A(mus, lead(n, B * d * .92), Bt(b0), .13, .1)
A(drm, crash(.5), Bt(33), .35)
# 37–47: calm: keys + bass only under the doctor line
for i, ns in enumerate([(55, 59, 64), (57, 60, 64), (55, 59, 62), (54, 57, 62), (55, 59, 64)]):
    s = 37 + i * 2; A(mus, keys(ns, Bt(2)), Bt(s), .22); A(mus, bass([E, Am, G, D, E][i] - 12, Bt(2)), Bt(s), .3)
# 47–54: last figure, one final hit at 50 and a ringing chord
for i, n in enumerate([E, G, D]):
    s = 47 + i; A(mus, power(n, B * .9, mute=True), Bt(s), .3); A(drm, tick(i % 2 == 0, .5), Bt(s), .3)
A(drm, crash(1.), Bt(50), .55); A(drm, kick(1.), Bt(50), .9)
A(mus, power(E, Bt(4)), Bt(50), .4); A(mus, bass(E - 12, Bt(4)), Bt(50), .45)

# ── foley (from the picture's events) ──
rng = np.random.default_rng(5)
def brush(v=1.): d = .14; tt = t_(d); return bp(noise(d), 900, 5000) * np.sin(np.pi * tt / d) ** 2 * v
def impact(v=1.):
    x = thump(1., 60).copy(); n = hp(noise(.12), 1800) * env_exp(.12, .02) * .5; x[:len(n)] += n; return x * v
def kiin(v=1.): d = 1.2; tt = t_(d); return sum(np.sin(2 * np.pi * f * tt) * env_exp(d, .35) * a for f, a in ((3520, .6), (5280, .3), (7040, .2))) * v
def pip(v=1.): d = .09; tt = t_(d); return np.sign(np.sin(2 * np.pi * 2600 * tt)) * .4 * np.minimum(1, (d - tt) / .01) * np.minimum(1, tt / .003) * v
def click(v=1.): d = .04; return (hp(noise(d), 3000) * env_exp(d, .003) + np.sin(2 * np.pi * 1800 * t_(d)) * env_exp(d, .004) * .5) * v
def gulp(v=1.): d = .18; tt = t_(d); return np.sin(2 * np.pi * np.cumsum(180 + 260 * tt / d) / SR) * np.sin(np.pi * tt / d) * v
def snore(v=1.): d = 1.1; tt = t_(d); return lp(noise(d), 380) * (np.sin(np.pi * tt / d) ** 2) * (1 + .5 * np.sin(2 * np.pi * 24 * tt)) * v
for e in EV:
    t, ty, g, p = e['t'], e['type'], e['g'], e['pan']
    if ty == 'brush': A(fx, brush(.5), t, g, p)
    elif ty == 'impact': A(fx, impact(.7), t, g, p)
    elif ty == 'click': A(fx, click(.5), t, g, p)
    elif ty == 'kiin': A(fx, kiin(.25), t, g, p)
    elif ty == 'heart': A(fx, heartbeat(.8), t, g, p); A(fx, heartbeat(.8), t + Bt(1), g * .8, p)
    elif ty == 'pipi': A(fx, pip(.5), t, g, p); A(fx, pip(.5), t + .13, g, p)
    elif ty == 'ui': A(fx, click(.25), t, g, p)
    elif ty == 'lid': A(fx, click(.6), t, g, p); A(fx, click(.4), t + .05, g, p)
    elif ty == 'gulp': A(fx, gulp(.25), t, g, p)
    elif ty == 'mug': A(fx, bp(noise(.08), 600, 2500) * env_exp(.08, .02) * .4, t, g, p)
    elif ty == 'ring': A(fx, click(.3), t, g, p)
    elif ty == 'snore': A(fx, snore(.12), t, g, p)
    elif ty == 'paper': A(fx, whoosh(.5, .15), t, g, p)
    elif ty == 'hush': A(fx, lp(noise(.8), 900) * np.sin(np.pi * t_(.8) / .8) * .05, t, g, p)
    elif ty == 'final': A(fx, impact(.8), t, g, p)
# ── ambience: night room tone, a low-passed TV murmur under the couch panel, kitchen air for the calm panel ──
rt = lp(noise(DUR + .4), 250); rt /= np.abs(rt).max(); A(amb, rt * db(-50), 0)
d = Bt(5); tt = t_(d); tv = bp(noise(d), 250, 1400) * (.6 + .4 * np.abs(np.sin(2 * np.pi * 3.1 * tt))) * np.minimum(1, tt / .3) * np.minimum(1, (d - tt) / .4)
A(amb, tv * db(-42), Bt(3), 1., -.4)
d = Bt(10); tt = t_(d); kit = lp(noise(d), 1200) * np.minimum(1, tt / .6) * np.minimum(1, (d - tt) / .8); A(amb, kit * db(-46), Bt(37))

# ── narration ──
# one ElevenLabs take (vo/take1_edit.wav: Mark, fixed with opuscar/tools/vo_fix.py, checked with vo_critique.py) at 0.15 s
vm = np.zeros(N)
y, sr = sf.read(os.path.join(HERE, 'vo', 'take1_edit.wav'))
if y.ndim > 1: y = y.mean(1)
if sr != SR: y = np.interp(np.arange(int(len(y) * SR / sr)) * sr / SR, np.arange(len(y)), y)
y = compress(y / np.abs(y).max() * .8, thr=.25, ratio=2.5); y = y / np.abs(y).max() * .9
A(vox, y, 0.15)
for L in json.load(open(os.path.join(HERE, 'vo', 'timing.json'))).values(): a = int(L['t'] * SR); vm[a:a + int((L['d'] + 0.1) * SR)] = 1
blk = 48; o = np.zeros(N // blk + 1); v = 0.
for i in range(len(o)):
    x = vm[i * blk:(i + 1) * blk].max() if i * blk < N else 0
    c = np.exp(-blk / (.05 * SR)) if x > v else np.exp(-blk / (.25 * SR)); v = x + (v - x) * c; o[i] = v
duck = np.repeat(o, blk)[:N]
music = (mus + drm) * (1 - duck * (1 - db(-12)))[:, None]
mix = music * db(-6) + fx * db(-3) * (1 - duck * (1 - db(-8)))[:, None] + amb + vox
# the freeze and the silence: music stops at beat 24, everything is silent 25–26
i24 = int(Bt(24) * SR); mix[i24:int(Bt(26) * SR)] -= (music * db(-6))[i24:int(Bt(26) * SR)]
i0, i1, nf = int(Bt(25) * SR), int(Bt(26) * SR) - 120, 240
mix[i0 - nf:i0] *= np.linspace(1, 0, nf)[:, None]; mix[i0:i1] = 0
mix = mix[:int(DUR * SR)]
mix = mix / np.abs(mix).max() * db(-1)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
vmk = vm[:len(mix)] > 0
print('mix written', round(len(mix) / SR, 3), 's; silence peak', round(20 * np.log10(np.abs(mix[i0:i1]).max() + 1e-12), 1), 'dB; voice RMS', round(rms(vox[:len(mix)][vmk]), 1), '; music under voice', round(rms((music * db(-6))[:len(mix)][vmk]), 1))
