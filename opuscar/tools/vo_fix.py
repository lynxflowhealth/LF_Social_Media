#!/usr/bin/env python3
"""vo_fix.py: apply local fixes to a voiceover take using the line spans from vo_critique.py (no credits).

  --level          match every line's loudness to the median line (gain per line, 30 ms ramps between them)
  --slow l1=0.92   time-stretch one line's span (pitch preserved, ffmpeg atempo); repeatable
  --trim-tail      cut 0.12 s after the last word, with a short fade
Writes a mono 48 kHz WAV. Re-run vo_critique.py on the result, then use its spans for captions and picture cues.

usage: python vo_fix.py TAKE.mp3 CRITIQUE.json OUT.wav [--level] [--slow l1=0.92 ...] [--trim-tail]
"""
import argparse, json, subprocess
import numpy as np, soundfile as sf

ap = argparse.ArgumentParser()
ap.add_argument('take'); ap.add_argument('critique'); ap.add_argument('out')
ap.add_argument('--level', action='store_true'); ap.add_argument('--slow', action='append', default=[]); ap.add_argument('--trim-tail', action='store_true')
a = ap.parse_args()
SR = 48000
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.take, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
x = np.frombuffer(raw, np.float32).astype(np.float64).copy()
C = json.load(open(a.critique)); L = C['lines']
cuts = [0] + [int(((L[i]['end'] + L[i + 1]['start']) / 2) * SR) for i in range(len(L) - 1)] + [len(x)]   # split mid-gap
segs = [x[cuts[i]:cuts[i + 1]].copy() for i in range(len(L))]
if a.level:
    med = float(np.median([l['rms_db'] for l in L]))
    for i, l in enumerate(L):
        g = 10 ** ((med - l['rms_db']) / 20); r = int(0.03 * SR)
        ramp = np.ones(len(segs[i])) * g
        if i: ramp[:r] = np.linspace(1 if i == 0 else 10 ** ((med - L[i - 1]['rms_db']) / 20), g, r)
        segs[i] *= ramp
        print(f"{l['id']}: {20 * np.log10(g):+.1f} dB")
if a.trim_tail:
    # The aligner's word end often misses a quiet final consonant ("yours" -> the s; "first" -> the st), so follow the
    # sound itself: keep every 10 ms frame within 45 dB of the line's peak, up to 0.6 s past the word end, plus 80 ms.
    s = segs[-1]; e0 = int((L[-1]['end'] - (cuts[-2] / SR)) * SR); fr = int(0.01 * SR); thr = np.abs(s).max() * 10 ** (-45 / 20); e = e0
    for i in range(e0, min(len(s) - fr, e0 + int(0.6 * SR)), fr):
        if np.sqrt(np.mean(s[i:i + fr] ** 2)) > thr: e = i + fr
    end = min(len(s), max(e0 + int(0.12 * SR), e + int(0.08 * SR))); s = s[:end].copy(); n = int(0.1 * SR); s[-n:] *= np.linspace(1, 0, n) ** 2; segs[-1] = s
    print(f'trim tail: kept {(end - e0) / SR:.2f} s after the last word end')
slow = dict(s.split('=') for s in a.slow)   # trim first: the spans refer to the unstretched take
for i, l in enumerate(L):
    if l['id'] in slow:
        f = float(slow[l['id']]); segs[i].astype(np.float32).tofile('/tmp/_vofix.f32')
        out = subprocess.run(['ffmpeg', '-v', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '/tmp/_vofix.f32', '-af', f'atempo={f:.4f}', '-f', 'f32le', '-'], capture_output=True, check=True).stdout
        segs[i] = np.frombuffer(out, np.float32).astype(np.float64); print(f"{l['id']}: slowed to {f:.2f}x")
y = np.concatenate(segs); y = y / max(1e-9, np.abs(y).max()) * 0.9
sf.write(a.out, y.astype(np.float32), SR); print(f"wrote {a.out}: {len(y) / SR:.2f} s")
